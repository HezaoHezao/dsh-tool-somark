/**
 * Tool-level tests for `somark_parse` over a fake `ctx.fs` provider and the
 * real tool registry: schema shape, execution flow, error codes, config
 * validation, and the env-var API key fallback. The external SoMark service
 * boundary (global `fetch`) is the only thing stubbed.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Context, Service } from '@deepseek-ai/cordis'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolExecutor from '@deepseek-ai/dsh-tool-executor-native'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { FileSystem, FsError, FsTargetKey, FsVersion } from '@deepseek-ai/dsh-fs'
import type { FsInfo, FsTarget } from '@deepseek-ai/dsh-fs'
import * as ToolSomark from '../src/index.ts'
import {
  DEFAULT_ELEMENT_FORMATS,
  DEFAULT_FEATURE_CONFIG,
  presentSomarkCall,
  presentSomarkResult,
} from '../src/index.ts'
import type { SomarkElementFormatOverrides } from '../src/index.ts'
import { executeTool } from './execute-tool.ts'
import { sessionKey } from '../src/project-login.ts'
import type { CredentialRecord } from '@deepseek-ai/dsh-credentials'

/** In-memory stand-in for `ctx.credentials`. */
class MemoryGrants extends Service {
  static inject = []
  records = new Map<string, CredentialRecord>()

  constructor(ctx: Context) {
    super(ctx, 'credentials')
  }

  async readRecord(key: unknown): Promise<CredentialRecord | undefined> {
    return this.records.get(String(key))
  }

  async modifyRecord(key: unknown, mutate: (current: CredentialRecord | undefined) => Promise<CredentialRecord | undefined>): Promise<CredentialRecord | undefined> {
    const id = String(key)
    const next = await mutate(this.records.get(id))
    if (next !== undefined) this.records.set(id, next)
    return this.records.get(id)
  }

  async deleteRecord(key: unknown): Promise<void> {
    this.records.delete(String(key))
  }
}

/** An in-memory fake `ctx.fs` provider for the tool under test. */
class FakeFs extends FileSystem {
  files = new Map<string, string>()
  dirs = new Set<string>()
  readError?: Error

  override async resolve(path: string): Promise<FsTarget> {
    return { targetKey: FsTargetKey(path), displayPath: path }
  }
  override processPath(target: FsTarget): string { return String(target.targetKey) }
  override fileUrl(target: FsTarget): string { return `file://${target.targetKey}` }
  override contains(parent: FsTarget, child: FsTarget): boolean {
    return child.targetKey === parent.targetKey || String(child.targetKey).startsWith(`${parent.targetKey}/`)
  }
  override async stat(target: FsTarget): Promise<FsInfo | undefined> {
    if (this.dirs.has(target.targetKey)) return { version: FsVersion('v1'), type: 'directory' }
    if (!this.files.has(target.targetKey)) return undefined
    return { version: FsVersion('v1'), type: 'file', size: this.files.get(target.targetKey)!.length }
  }
  override async lstat(): Promise<undefined> { return undefined }
  override async readText(target: FsTarget): Promise<string> {
    return this.files.get(target.targetKey) ?? ''
  }
  override async streamText(_target: FsTarget): Promise<AsyncIterable<string>> {
    return (async function* () {})()
  }
  override async readBytes(target: FsTarget, _signal: AbortSignal | undefined, maxBytes: number): Promise<Uint8Array> {
    if (this.readError !== undefined) throw this.readError
    const bytes = new TextEncoder().encode(this.files.get(target.targetKey) ?? '')
    if (bytes.length > maxBytes) {
      throw new FsError(`too large: ${target.displayPath}`, 'FS_TOO_LARGE')
    }
    return bytes
  }
  override async listDir(): Promise<never> { throw new Error('unused') }
  override async writeText(): Promise<never> { throw new Error('unused') }
  override async editText(): Promise<never> { throw new Error('unused') }
}

/** A one-page PDF: the free tier counts pages before upload. */
const PDF = '%PDF-1.4\n1 0 obj\n<< /Type /Pages /Kids [] /Count 1 >>\nendobj\n%%EOF\n'

/** A Response whose `json()` resolves to the given body. */
function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as unknown as Response
}

/** The two-call happy-path fetch sequence: submit then SUCCESS. */
function happyFetch(): ReturnType<typeof vi.fn> {
  return vi.fn(async (_input: string) => {
    if (_input.endsWith('/parse/async')) return jsonResponse({ data: { task_id: 't-1' } })
    return jsonResponse({
      data: {
        status: 'SUCCESS',
        result: { outputs: { markdown: 'parsed content', json: { metadata: { page_count: 3, token_count: 50 } } } },
      },
    })
  })
}

/** Mount the registry, fake fs, and tool plugin; return an executor helper. */
async function mount(config?: ToolSomark.Config) {
  const ctx = new Context()
  await ctx.plugin(MemoryGrants)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolExecutor)
  await ctx.plugin(FakeFs)
  const fiber = await ctx.plugin(ToolSomark, config ?? {})
  const call = (name: string, args: unknown) => executeTool(ctx, name, args)
  return { ctx, fiber, fs: ctx.fs as FakeFs, call, grants: ctx.get('credentials') as MemoryGrants }
}

beforeEach(() => {
  // A shell set up for a SoMark test deployment must not move these requests.
  vi.stubEnv('SOMARK_API_BASE_URL', '')
  vi.stubEnv('SOMARK_AUTH_ORIGIN', '')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('somark_parse registration', () => {
  it('registers the tool with a required path and optional outputFormats', async () => {
    const { ctx, fiber } = await mount()
    const schema = ctx.tools.schemas().find(s => s.name === 'somark_parse')
    expect(schema).toBeDefined()
    const parameters = schema!.parameters as { properties: Record<string, unknown>; required?: string[] }
    expect(Object.keys(parameters.properties)).toEqual(['path', 'outputFormats'])
    expect(parameters.required).toContain('path')
    await fiber.dispose()
  })

  it('presents the call as a read-kind card with the file location', () => {
    expect(presentSomarkCall({ path: '/tmp/doc.pdf' })).toEqual({
      card: 'generic',
      title: 'Parse /tmp/doc.pdf',
      kind: 'read',
      rawInput: '/tmp/doc.pdf',
      locations: [{ path: '/tmp/doc.pdf' }],
    })
    expect(presentSomarkResult({ path: '/tmp/doc.pdf' })).toEqual({ card: 'generic', title: 'Parsed doc.pdf' })
  })
})

describe('somark_parse execution', () => {
  it.each([
    ['somark-cn', 'https://somark.cn/api/v1', 'configured-key'],
    ['somark-global', 'https://somark.ai/api/v1', 'configured-key'],
    ['oxr-free', 'https://free-oxr.somark.cn/api/v1', null],
    ['private', 'http://localhost:8080/api/v1', 'configured-key'],
  ] as const)('uses the selected %s service for submission and polling', async (service, baseURL, expectedKey) => {
    const fetchMock = vi.fn(async (input: string, init: RequestInit) => {
      const body = init.body as FormData | URLSearchParams
      expect(body.get('api_key')).toBe(expectedKey)
      return input.endsWith('/parse/async')
        ? jsonResponse({ data: { task_id: 't-1' } })
        : jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({
      service,
      baseURL: service === 'private' ? `${baseURL}/` : 'https://old.example/api/v1',
      apiKey: 'configured-key',
      apiKeyBaseURL: baseURL,
      pollIntervalMs: 1,
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).isError).toBe(false)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      `${baseURL}/parse/async`, `${baseURL}/parse/async_check`,
    ])
    await fiber.dispose()
  })

  it('sends the project sign-in instead of the API key', async () => {
    const fetchMock = vi.fn(async (_input: string, init: RequestInit) => {
      const headers = init.headers as Record<string, string>
      expect(headers.authorization).toBe('Bearer access-1')
      expect((init.body as FormData).has('api_key')).toBe(false)
      return _input.endsWith('/parse/async')
        ? jsonResponse({ data: { task_id: 't-1' } })
        : jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call, grants } = await mount({
      service: 'somark-cn', apiKey: 'configured-key', apiKeyBaseURL: 'https://somark.cn/api/v1', pollIntervalMs: 1,
    })
    grants.records.set(String(sessionKey('cn')), {
      kind: 'grant',
      payload: {
        client_id: 'somark-dsh',
        site: 'cn',
        auth_origin: 'https://somark.cn',
        session_id: 7,
        account_label: 'user@example.com',
        project_id: 'prj_1',
        project_name: '合同解析',
        base_url: 'https://somark.cn/api/v1',
        access_token: 'access-1',
        refresh_token: 'refresh-1',
        access_expires_at: Date.now() / 1000 + 600,
        session_expires_at: Date.now() / 1000 + 86400,
        device_id: 'device-device-device',
      },
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).isError).toBe(false)
    await fiber.dispose()
  })

  it('does not use a saved China key on the global endpoint', async () => {
    vi.stubEnv('SOMARK_API_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({
      service: 'somark-global', apiKey: 'china-key', apiKeyBaseURL: 'https://somark.cn/api/v1',
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    const result = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(result.isError && result.error?.info?.code).toBe('NO_API_KEY')
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })

  it('omits the key when a private deployment address changes', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string, init: RequestInit) => {
      expect((init.body as FormData | URLSearchParams).has('api_key')).toBe(false)
      return input.endsWith('/parse/async')
        ? jsonResponse({ data: { task_id: 't-1' } })
        : jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    }))
    const { fiber, fs, call } = await mount({
      service: 'private', baseURL: 'http://localhost:8081/api/v1',
      apiKey: 'private-key', apiKeyBaseURL: 'http://localhost:8080/api/v1', pollIntervalMs: 1,
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).isError).toBe(false)
    await fiber.dispose()
  })

  it('rejects a missing private URL before submitting a request', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ service: 'private' })
    fs.files.set('/tmp/doc.pdf', PDF)
    const result = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(result.isError && result.error?.info?.code).toBe('CONFIG_INVALID')
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })

  it('parses a document end-to-end and renders the summary', async () => {
    const fetchMock = happyFetch()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ apiKey: 'k', baseURL: 'https://somark.test/v1' })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(false)
    const text = out.content.map(b => b.type === 'text' ? b.text : '').join('')
    expect(text).toContain('Parsed 3 page(s), 50 token(s).')
    expect(text).toContain('parsed content')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const submitInit = fetchMock.mock.calls[0]![1] as RequestInit
    const form = submitInit.body as FormData
    expect(form.get('api_key')).toBe('k')
    expect((form.get('file') as File).name).toBe('doc.pdf')
    expect(form.get('element_formats')).toBe(JSON.stringify(DEFAULT_ELEMENT_FORMATS))
    expect(form.get('feature_config')).toBe(JSON.stringify(DEFAULT_FEATURE_CONFIG))
    await fiber.dispose()
  })

  it('honors a per-call outputFormats override', async () => {
    const fetchMock = vi.fn(async (input: string, init: RequestInit) => {
      if (input.endsWith('/parse/async')) {
        const form = init.body as FormData
        expect(form.getAll('output_formats')).toEqual(['markdown'])
        return jsonResponse({ data: { task_id: 't-1' } })
      }
      return jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf', outputFormats: ['markdown'] })
    expect(out.isError).toBe(false)
    await fiber.dispose()
  })

  it('reads the API key from the environment when config omits it', async () => {
    const fetchMock = vi.fn(async (input: string, init: RequestInit) => {
      if (input.endsWith('/parse/async')) {
        const form = init.body as FormData
        expect(form.get('api_key')).toBe('env-key')
        return jsonResponse({ data: { task_id: 't-1' } })
      }
      return jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('SOMARK_API_KEY', 'env-key')
    const { fiber, fs, call } = await mount()
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(false)
    await fiber.dispose()
  })

  it('fails with NO_API_KEY when neither config nor env provides one', async () => {
    vi.stubEnv('SOMARK_API_KEY', '')
    const { fiber, fs, call } = await mount()
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('NO_API_KEY')
    await fiber.dispose()
  })

  it('fails with NO_API_KEY when the variable is absent from the environment', async () => {
    const hadKey = Object.hasOwn(process.env, 'SOMARK_API_KEY')
    const saved = process.env.SOMARK_API_KEY
    delete process.env.SOMARK_API_KEY
    try {
      const { fiber, fs, call } = await mount()
      fs.files.set('/tmp/doc.pdf', PDF)
      const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
      expect(out.isError).toBe(true)
      expect(out.error?.info?.code).toBe('NO_API_KEY')
      await fiber.dispose()
    } finally {
      if (hadKey) process.env.SOMARK_API_KEY = saved
    }
  })

  it('fails with DOCUMENT_NOT_FOUND for a missing path', async () => {
    const { fiber, call } = await mount({ apiKey: 'k' })
    const out = await call('somark_parse', { path: '/tmp/missing.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('DOCUMENT_NOT_FOUND')
    await fiber.dispose()
  })

  it('fails with DOCUMENT_NOT_A_FILE for a directory', async () => {
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.dirs.add('/tmp/folder')
    const out = await call('somark_parse', { path: '/tmp/folder' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('DOCUMENT_NOT_A_FILE')
    await fiber.dispose()
  })

  it('fails with UNSUPPORTED_EXTENSION for an unknown extension', async () => {
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/notes.txt', 'text')
    const out = await call('somark_parse', { path: '/tmp/notes.txt' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('UNSUPPORTED_EXTENSION')
    await fiber.dispose()
  })

  it('fails with UNSUPPORTED_EXTENSION for a path without an extension', async () => {
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/notes', 'text')
    const out = await call('somark_parse', { path: '/tmp/notes' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('UNSUPPORTED_EXTENSION')
    expect(out.content.map(b => b.type === 'text' ? b.text : '').join('')).toContain('(none)')
    await fiber.dispose()
  })

  it('passes through a non-size filesystem read failure', async () => {
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/doc.pdf', PDF)
    fs.readError = new Error('backend exploded')
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(true)
    expect(out.content.map(b => b.type === 'text' ? b.text : '').join('')).toContain('backend exploded')
    await fiber.dispose()
  })

  it('fails with FILE_TOO_LARGE when the read exceeds the upload cap', async () => {
    const { fiber, fs, call } = await mount({ apiKey: 'k', maxFileBytes: 5 })
    fs.files.set('/tmp/big.pdf', 'way more than five bytes')
    const out = await call('somark_parse', { path: '/tmp/big.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('FILE_TOO_LARGE')
    await fiber.dispose()
  })

  it('surfaces a rejected submission as SUBMIT_FAILED', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({}, false, 400)))
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('SUBMIT_FAILED')
    await fiber.dispose()
  })

  it('surfaces a SoMark FAILED status as TASK_FAILED', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => {
      if (input.endsWith('/parse/async')) return jsonResponse({ data: { task_id: 't-1' } })
      return jsonResponse({ data: { status: 'FAILED', reason: 'corrupt' } })
    }))
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('TASK_FAILED')
    await fiber.dispose()
  })

  it('fails with POLL_TIMEOUT when the task never completes', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => {
      if (input.endsWith('/parse/async')) return jsonResponse({ data: { task_id: 't-1' } })
      return jsonResponse({ data: { status: 'PENDING' } })
    }))
    const { fiber, fs, call } = await mount({ apiKey: 'k', maxPollAttempts: 2, pollIntervalMs: 1 })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(true)
    expect(out.error?.info?.code).toBe('POLL_TIMEOUT')
    await fiber.dispose()
  })

  it('caps the returned markdown and flags truncation', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: string) => {
      if (input.endsWith('/parse/async')) return jsonResponse({ data: { task_id: 't-1' } })
      return jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'long markdown body', json: { metadata: { page_count: 1, token_count: 2 } } } } } })
    }))
    const { fiber, fs, call } = await mount({ apiKey: 'k', markdownCapChars: 5, jsonCapChars: 4 })
    fs.files.set('/tmp/doc.pdf', PDF)
    const out = await call('somark_parse', { path: '/tmp/doc.pdf' })
    expect(out.isError).toBe(false)
    const text = out.content.map(b => b.type === 'text' ? b.text : '').join('')
    expect(text).toContain('long ')
    expect(text).toContain('[Markdown truncated at the configured output cap; the parse itself is complete.]')
    expect(text).toContain('[JSON omitted: larger than the configured output cap.]')
    await fiber.dispose()
  })
})

describe('somark_parse tiers', () => {
  it.each([
    ['a type it does not take', '/tmp/doc.docx', 'docx bytes', 'UNSUPPORTED_EXTENSION', /does not take \.docx/],
    ['a PDF over 20 pages', '/tmp/doc.pdf', PDF.replace('/Count 1', '/Count 21'), 'FILE_TOO_LARGE', /this PDF has 21/],
    ['a file over 10 MB', '/tmp/scan.png', 'x'.repeat(10 * 1024 * 1024 + 1), 'FILE_TOO_LARGE', /this one is 10\.00 MB/],
  ])('refuses %s on the free tier before upload', async (_label, path, content, code, message) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ service: 'oxr-free' })
    fs.files.set(path, content)
    const out = await call('somark_parse', { path })
    expect(out.isError && out.error?.info?.code).toBe(code)
    expect(out.content.map(b => b.type === 'text' ? b.text : '').join('')).toMatch(message)
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })

  it('treats an official address entered as a private deployment as the official API', async () => {
    vi.stubEnv('SOMARK_API_KEY', 'env-key')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ service: 'private', baseURL: 'https://somark.cn/api/v1' })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).error?.info?.code).toBe('NO_API_KEY')
    await fiber.dispose()

    const plain = await mount({ service: 'private', baseURL: 'http://somark.cn/api/v1', apiKey: 'k' })
    plain.fs.files.set('/tmp/doc.pdf', PDF)
    expect((await plain.call('somark_parse', { path: '/tmp/doc.pdf' })).error?.info?.code).toBe('CONFIG_INVALID')
    expect(fetchMock).not.toHaveBeenCalled()
    await plain.fiber.dispose()
  })

  it('still needs a key for an address saved without a service, as in 0.1.2', async () => {
    vi.stubEnv('SOMARK_API_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ baseURL: 'http://localhost:8080/api/v1' })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).error?.info?.code).toBe('NO_API_KEY')
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })
})

describe('test deployment', () => {
  const TEST_API = 'https://somark-test.example/api/v1'
  const TEST_ORIGIN = 'https://somark-test.example'

  /** A fetch stub that records the address and key of every request. */
  function recordingFetch(): ReturnType<typeof vi.fn> {
    return vi.fn(async (input: string, init: RequestInit) => {
      void init
      return input.endsWith('/parse/async')
        ? jsonResponse({ data: { task_id: 't-1' } })
        : jsonResponse({ data: { status: 'SUCCESS', result: { outputs: { markdown: 'md' } } } })
    })
  }
  const keysOf = (fetchMock: ReturnType<typeof vi.fn>) => fetchMock.mock.calls
    .map(([, init]) => (init as RequestInit).body as FormData | URLSearchParams)
    .map(body => body.get('api_key'))

  it('takes the official API’s place when both variables name its origin, with the environment key', async () => {
    vi.stubEnv('SOMARK_API_BASE_URL', `${TEST_API}/`)
    vi.stubEnv('SOMARK_AUTH_ORIGIN', TEST_ORIGIN)
    vi.stubEnv('SOMARK_API_KEY', 'test-key')
    const fetchMock = recordingFetch()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({
      service: 'somark-cn', apiKey: 'saved-key', apiKeyBaseURL: 'https://somark.cn/api/v1', pollIntervalMs: 1,
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).isError).toBe(false)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([`${TEST_API}/parse/async`, `${TEST_API}/parse/async_check`])
    expect(keysOf(fetchMock)).toEqual(['test-key', 'test-key'])
    await fiber.dispose()
  })

  it('never sends a key saved without its address to the test deployment', async () => {
    vi.stubEnv('SOMARK_API_BASE_URL', TEST_API)
    vi.stubEnv('SOMARK_AUTH_ORIGIN', TEST_ORIGIN)
    vi.stubEnv('SOMARK_API_KEY', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ apiKey: 'saved-key' })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).error?.info?.code).toBe('NO_API_KEY')
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })

  it.each([
    ['only the API address is set', TEST_API, ''],
    ['the two origins differ', TEST_API, 'https://other.example'],
    ['the free tier is chosen', TEST_API, TEST_ORIGIN],
  ])('changes nothing when %s', async (label, api, origin) => {
    vi.stubEnv('SOMARK_API_BASE_URL', api)
    vi.stubEnv('SOMARK_AUTH_ORIGIN', origin)
    const fetchMock = recordingFetch()
    vi.stubGlobal('fetch', fetchMock)
    const free = label === 'the free tier is chosen'
    const { fiber, fs, call } = await mount({
      service: free ? 'oxr-free' : 'somark-cn', apiKey: 'saved-key', apiKeyBaseURL: 'https://somark.cn/api/v1', pollIntervalMs: 1,
    })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).isError).toBe(false)
    expect(fetchMock.mock.calls[0]![0]).toBe(free ? 'https://free-oxr.somark.cn/api/v1/parse/async' : 'https://somark.cn/api/v1/parse/async')
    await fiber.dispose()
  })

  it('refuses a test deployment reached over plain http', async () => {
    vi.stubEnv('SOMARK_API_BASE_URL', 'http://somark-test.example/api/v1')
    vi.stubEnv('SOMARK_AUTH_ORIGIN', 'http://somark-test.example')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, fs, call } = await mount({ apiKey: 'k' })
    fs.files.set('/tmp/doc.pdf', PDF)
    expect((await call('somark_parse', { path: '/tmp/doc.pdf' })).error?.info?.code).toBe('CONFIG_INVALID')
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })
})

describe('somark_usage', () => {
  const answer = {
    code: 0,
    data: {
      remaining_paid_pages: 1200,
      remaining_free_pages_today: 30,
      remaining_free_pages_this_month: 400,
      usage: { range: { start_date: '2026-01-01', end_date: null }, total_pages: 12, projects: [] },
    },
  }

  it('registers the tool with optional filters', async () => {
    const { ctx, fiber } = await mount()
    const schema = ctx.tools.schemas().find(s => s.name === 'somark_usage')
    expect(schema).toBeDefined()
    const parameters = schema!.parameters as { properties: Record<string, unknown>; required?: string[] }
    expect(Object.keys(parameters.properties)).toEqual(['projectId', 'startDate', 'endDate'])
    expect(parameters.required ?? []).toEqual([])
    await fiber.dispose()
  })

  it('reports the remaining pages and sends the filters with the key', async () => {
    const fetchMock = vi.fn(async (input: string, init: RequestInit) => {
      expect(input).toBe('https://somark.cn/api/v1/usage')
      const body = init.body as URLSearchParams
      expect(body.get('api_key')).toBe('k')
      expect(body.get('project_id')).toBe('p-1')
      expect(body.get('start_date')).toBe('2026-01-01')
      expect(body.has('end_date')).toBe(false)
      return jsonResponse(answer)
    })
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, call } = await mount({ apiKey: 'k' })
    const out = await call('somark_usage', { projectId: 'p-1', startDate: '2026-01-01' })
    expect(out.isError).toBe(false)
    const text = out.content.map(b => b.type === 'text' ? b.text : '').join('')
    expect(text).toContain('Paid pages remaining: 1,200')
    expect(text).toContain('Dashboard: https://somark.cn/workbench')
    expect(text).toContain('Pages used from 2026-01-01 to today: 12')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await fiber.dispose()
  })

  it.each([
    ['on the free tier', { service: 'oxr-free' }, {}, 'USAGE_UNAVAILABLE'],
    ['for a deployment without a key', { service: 'private', baseURL: 'http://localhost:8080/api/v1' }, {}, 'NO_API_KEY'],
    ['for a date that does not exist', { apiKey: 'k' }, { endDate: '2026-02-30' }, 'INVALID_ARGUMENT'],
  ] as const)('sends nothing %s', async (_label, config, args, code) => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { fiber, call } = await mount(config as ToolSomark.Config)
    const out = await call('somark_usage', args)
    expect(out.isError && out.error?.info?.code).toBe(code)
    expect(fetchMock).not.toHaveBeenCalled()
    await fiber.dispose()
  })
})

describe('somark_parse config validation', () => {
  it.each([
    ['an empty outputFormats list', { outputFormats: [] }, /At least one output format/],
    ['an unsupported element format', { elementFormats: { image: 'bogus' } as unknown as SomarkElementFormatOverrides }, /invalid config/],
    ['an unknown feature key', { featureConfig: { bogus: true } as never }, /Unknown feature config/],
    ['a non-integer pollIntervalMs', { pollIntervalMs: 1.5 }, /pollIntervalMs must be a positive integer/],
    ['a zero maxPollAttempts', { maxPollAttempts: 0 }, /maxPollAttempts must be a positive integer/],
    ['a zero maxFileBytes', { maxFileBytes: 0 }, /maxFileBytes must be a positive integer/],
    ['a zero markdownCapChars', { markdownCapChars: 0 }, /markdownCapChars must be a positive integer/],
    ['a zero jsonCapChars', { jsonCapChars: 0 }, /jsonCapChars must be a positive integer/],
  ])('rejects %s at load', async (_label, config, message) => {
    await expect(mount(config)).rejects.toThrow(message)
  })
})
