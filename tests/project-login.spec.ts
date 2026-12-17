import { describe, expect, it, vi } from 'vitest'
import {
  SOMARK_DSH_CLIENT_ID,
  accessForAddress,
  sessionKey,
  startProjectAuthorization,
  waitForProjectApproval,
  type GrantStore,
  type ProjectSession,
} from '../src/project-login.ts'
import type { CredentialKey, CredentialRecord } from '@deepseek-ai/dsh-credentials'

function memoryStore(seed: Record<string, CredentialRecord> = {}): GrantStore & { records: Map<string, CredentialRecord> } {
  const records = new Map(Object.entries(seed))
  return {
    records,
    async readRecord(key) { return records.get(String(key)) },
    async modifyRecord(key, mutate) {
      const id = String(key)
      const next = await mutate(records.get(id))
      if (next !== undefined) records.set(id, next)
      return records.get(id)
    },
    async deleteRecord(key) { records.delete(String(key)) },
  }
}

function approved(extra: Record<string, unknown> = {}) {
  return {
    status: 200,
    payload: {
      code: 0,
      data: {
        status: 'approved',
        access_token: 'access-1',
        refresh_token: 'refresh-1',
        expires_in: 900,
        session_expires_at: '2026-12-31T00:00:00Z',
        session_id: 7,
        account_label: 'user@example.com',
        project: { id: 'prj_1', name: '合同解析' },
        base_url: 'https://somark.cn/api/v1',
        ...extra,
      },
    },
  }
}

const session = (accessExpiresAt: number): ProjectSession => ({
  clientId: SOMARK_DSH_CLIENT_ID,
  site: 'cn',
  authOrigin: 'https://somark.cn',
  sessionId: 7,
  accountLabel: 'user@example.com',
  projectId: 'prj_1',
  projectName: '合同解析',
  baseUrl: 'https://somark.cn/api/v1',
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  accessExpiresAt,
  sessionExpiresAt: Date.now() / 1000 + 86400,
  deviceId: 'device-device-device',
})

describe('project sign-in', () => {
  it('asks for a project with the DSH client id and opens no redirect fields', async () => {
    const bodies: Record<string, string>[] = []
    const post = vi.fn(async (_url: string, body: Record<string, string>) => {
      bodies.push(body)
      if (bodies.length === 1) {
        return {
          status: 200,
          payload: {
            code: 0,
            data: {
              request_id: 'req',
              verification_uri: 'https://somark.cn/authorize?request_id=req',
              verification_code: 'ABCD-EFGH',
              device_code: 'device-secret',
              expires_in: 600,
              interval: 5,
            },
          },
        }
      }
      return approved()
    })
    const pending = await startProjectAuthorization({
      site: 'cn', origin: 'https://somark.cn', deviceId: 'device-device-device', post,
    })
    expect(bodies[0]).toEqual({
      client_id: SOMARK_DSH_CLIENT_ID,
      authorization_mode: 'project',
      device_label: 'DSH',
      device_id: 'device-device-device',
    })
    expect(bodies[0]).not.toHaveProperty('redirect_uri')
    expect(bodies[0]).not.toHaveProperty('client_secret')
    const saved = await waitForProjectApproval(pending, { post, sleep: async () => {} })
    expect(saved.projectName).toBe('合同解析')
    expect(saved.accessToken).toBe('access-1')
    expect(post.mock.calls[1]?.[1]).toEqual({ client_id: SOMARK_DSH_CLIENT_ID, device_code: 'device-secret' })
  })

  it('drops device_id and retries when an older server rejects the extra field', async () => {
    const bodies: Record<string, string>[] = []
    const post = vi.fn(async (_url: string, body: Record<string, string>) => {
      bodies.push(body)
      if ('device_id' in body) return { status: 400, payload: { code: 400, message: 'bad' } }
      return {
        status: 200,
        payload: {
          code: 0,
          data: {
            request_id: 'req',
            verification_uri: 'https://somark.cn/authorize?request_id=req',
            verification_code: 'ABCD-EFGH',
            device_code: 'device-secret',
            expires_in: 600,
            interval: 5,
          },
        },
      }
    })
    await startProjectAuthorization({ site: 'cn', origin: 'https://somark.cn', deviceId: 'device-device-device', post })
    expect(Object.keys(bodies[1] ?? {}).sort()).toEqual(['authorization_mode', 'client_id', 'device_label'])
  })

  it('refuses an approval page on another host', async () => {
    const post = vi.fn(async () => ({
      status: 200,
      payload: {
        code: 0,
        data: {
          request_id: 'req',
          verification_uri: 'https://evil.example/authorize?request_id=req',
          verification_code: 'ABCD-EFGH',
          device_code: 'device-secret',
          expires_in: 600,
          interval: 5,
        },
      },
    }))
    await expect(startProjectAuthorization({
      site: 'cn', origin: 'https://somark.cn', deviceId: 'device-device-device', post,
    })).rejects.toThrow(/not on the site/)
  })

  it('uses a saved access token and renews it when it is about to expire', async () => {
    const fresh = session(Date.now() / 1000 + 600)
    const store = memoryStore({
      [String(sessionKey('cn'))]: {
        kind: 'grant',
        payload: {
          client_id: fresh.clientId,
          site: fresh.site,
          auth_origin: fresh.authOrigin,
          session_id: fresh.sessionId,
          account_label: fresh.accountLabel,
          project_id: fresh.projectId,
          project_name: fresh.projectName,
          base_url: fresh.baseUrl,
          access_token: fresh.accessToken,
          refresh_token: fresh.refreshToken,
          access_expires_at: fresh.accessExpiresAt,
          session_expires_at: fresh.sessionExpiresAt,
          device_id: fresh.deviceId,
        },
      },
    })
    const post = vi.fn(async () => approved({ access_token: 'access-2', refresh_token: 'refresh-2' }))
    await expect(accessForAddress(store, 'cn', 'https://somark.cn/api/v1', { post })).resolves.toBe('access-1')
    expect(post).not.toHaveBeenCalled()

    const expiring = session(Date.now() / 1000 + 10)
    store.records.set(String(sessionKey('cn') as CredentialKey), {
      kind: 'grant',
      payload: { ...store.records.get(String(sessionKey('cn')))!.payload as object, access_expires_at: expiring.accessExpiresAt },
    })
    await expect(accessForAddress(store, 'cn', 'https://somark.cn/api/v1', { post })).resolves.toBe('access-2')
    expect(post.mock.calls[0]?.[1]).toEqual({ client_id: SOMARK_DSH_CLIENT_ID, refresh_token: 'refresh-1' })
    expect(post.mock.calls[0]?.[1]).not.toHaveProperty('client_secret')
  })
})
