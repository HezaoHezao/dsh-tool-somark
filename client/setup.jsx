import React, { useCallback, useEffect, useId, useState, useSyncExternalStore } from 'react'
import { Button, Input, Modal, SegmentedControl, StateDot, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import { SERVICES, SERVICE_PRESETS, serviceBaseURL } from '../src/services.ts'

const packageName = 'dsh-tool-somark'
const entryId = 'tool-somark'
/** How long the page waits for the plugin to answer a sign-in request before saying it did not. */
const ANSWER_TIMEOUT_MS = 20_000

const fieldSurface = {
  border: '0.5px solid var(--dsw-alias-border-l4)',
  borderRadius: 'var(--dsw-radius-md)',
  background: 'var(--dsw-alias-bg-layer-1)',
}
const panelSurface = { ...fieldSurface, display: 'grid', gap: 10, padding: 12 }
const fieldLabel = { fontSize: 13, fontWeight: 500, lineHeight: 1.5, color: 'var(--dsw-alias-label-primary)' }
const bodyText = { fontSize: 13, lineHeight: 1.5, color: 'var(--dsw-alias-label-secondary)' }
const hintText = { fontSize: 12, lineHeight: 1.5, color: 'var(--dsw-alias-label-tertiary)' }
const errorText = { fontSize: 12, lineHeight: 1.5, color: 'var(--dsw-alias-label-error)' }
const stateRow = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 14, lineHeight: 1.5, color: 'var(--dsw-alias-label-primary)' }
const actionRow = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }

const labels = {
  zh: {
    title: '选择文档解析服务', field: '解析服务', placeholder: '请选择', close: '关闭',
    later: '稍后设置', cancel: '取消', save: '保存', saving: '保存中', saved: '已保存',
    address: url => `接口地址：${url}`, privateAddress: '接口地址（baseURL）',
    free: '无需登录或 API Key。单个文件不超过 10 MB、20 页，支持 PDF 和图片。',
    connection: '连接方式', connectionLabel: '选择连接 SoMark 的方式',
    viaLogin: '账号登录', viaKey: 'API Key', inUse: '使用中',
    loginIntro: '在浏览器中登录 SoMark 并选择项目，解析用量计入该项目，无需复制 API Key。',
    signIn: '登录并选择项目', starting: '正在打开登录页…',
    waiting: '请在浏览器中登录并选择项目。', code: '请核对页面上的请求码：',
    openPage: '若浏览器未自动打开，请点击此处打开登录页', cancelSignIn: '取消登录',
    signedIn: '已登录', project: name => `项目「${name}」`, switchProject: '切换项目', signOut: '退出登录',
    keyNewer: 'API Key 的配置时间较晚，当前使用 API Key。重新登录后将使用账号登录。',
    loginNewer: '账号登录的配置时间较晚，当前使用账号登录。保存新的 API Key 后将使用 API Key。',
    keyConfigured: '已配置', replaceKey: '更换', keyPlaceholder: '输入所选站点的 API Key', newKey: '输入新的 API Key',
    keyEnvironment: '也可通过环境变量 SOMARK_API_KEY 配置。', optionalKey: 'API Key（选填）',
    switchTitle: name => `切换到 ${name}？`,
    switchIntro: name => `当前服务为 ${name}。切换前将执行以下操作：`,
    switchSignOut: '退出当前账号登录，并撤销服务端授权',
    switchKey: '删除本机保存的 API Key（SoMark 平台上的 API Key 不受影响）',
    switchThenLogin: '然后打开浏览器，登录新的服务。',
    switchEnv: '环境变量 SOMARK_API_KEY 不受影响。',
    switchConfirm: '退出并切换', switchConfirmLogin: '退出并登录',
    invalidURL: '请输入有效的 HTTP 或 HTTPS 接口服务地址。',
    failed: '保存失败，请重试。', unavailable: '当前配置不可编辑。',
    requestFailed: '操作未完成，请重试。', noAnswer: '未收到登录结果，请重试。',
    why: {
      refused: 'SoMark 未接受本次登录请求，该站点可能尚未开通 DSH 账号登录。请改用 API Key。',
      unreachable: '无法连接 SoMark 登录服务，请检查网络后重试。',
      denied: '授权请求已在浏览器中被拒绝。',
      expired: '登录页已过期，请重新登录。',
      unsupported: '该站点暂不支持账号登录，请改用 API Key。',
      config: '登录地址配置无效，请检查 SOMARK_AUTH_ORIGIN。',
      busy: '已有登录正在进行，请先完成或取消。',
      ended: '登录已失效，请重新登录。',
      other: '登录未完成，请重试。',
    },
    'somark-cn': 'SoMark API 国内站', 'somark-global': 'SoMark API 海外站',
    'oxr-free': 'OXR Free API', private: '私有化部署',
  },
  en: {
    title: 'Choose a document parsing service', field: 'Parsing service', placeholder: 'Select a service', close: 'Close',
    later: 'Set up later', cancel: 'Cancel', save: 'Save', saving: 'Saving', saved: 'Saved',
    address: url => `API address: ${url}`, privateAddress: 'API address (baseURL)',
    free: 'No sign-in or API key needed. Up to 10 MB and 20 pages per file; PDF and images only.',
    connection: 'Connection', connectionLabel: 'How to connect to SoMark',
    viaLogin: 'Account sign-in', viaKey: 'API key', inUse: 'In use',
    loginIntro: 'Sign in to SoMark in the browser and choose a project. Parsing counts against that project; no key to copy.',
    signIn: 'Sign in and choose a project', starting: 'Opening the sign-in page…',
    waiting: 'Sign in in the browser and choose a project.', code: 'Check that the page shows the code',
    openPage: 'If the browser did not open, open the sign-in page here', cancelSignIn: 'Cancel sign-in',
    signedIn: 'Signed in', project: name => `Project “${name}”`, switchProject: 'Switch project', signOut: 'Sign out',
    keyNewer: 'The API key was saved later, so it is in use. Sign in again to use the account instead.',
    loginNewer: 'The account was signed in later, so it is in use. Save a new API key to use the key instead.',
    keyConfigured: 'Configured', replaceKey: 'Replace', keyPlaceholder: 'Enter the API key for this site', newKey: 'Enter a new API key',
    keyEnvironment: 'You can also set SOMARK_API_KEY.', optionalKey: 'API key (optional)',
    switchTitle: name => `Switch to ${name}?`,
    switchIntro: name => `You are using ${name}. Before switching:`,
    switchSignOut: 'You are signed out (the authorization is revoked on the server too)',
    switchKey: 'The API key saved on this machine is removed (it is not revoked on SoMark)',
    switchThenLogin: 'Then the browser opens to sign in to the new service.',
    switchEnv: 'The SOMARK_API_KEY environment variable is not affected.',
    switchConfirm: 'Sign out and switch', switchConfirmLogin: 'Sign out and sign in',
    invalidURL: 'Enter a valid HTTP or HTTPS API address.',
    failed: 'Could not save. Please try again.', unavailable: 'This configuration is read-only.',
    requestFailed: 'The operation did not complete. Please try again.', noAnswer: 'No sign-in result arrived. Please try again.',
    why: {
      refused: 'SoMark did not accept this sign-in request; account sign-in for DSH may not be open on this site yet. Use an API key for now.',
      unreachable: 'Could not reach the SoMark sign-in service. Check the network and try again.',
      denied: 'You declined the authorization in the browser.',
      expired: 'The sign-in page expired. Please sign in again.',
      unsupported: 'This site does not support account sign-in yet. Use an API key.',
      config: 'The sign-in address is not valid. Check SOMARK_AUTH_ORIGIN.',
      busy: 'Another sign-in is in progress. Finish or cancel it first.',
      ended: 'The sign-in has ended. Please sign in again.',
      other: 'The sign-in did not complete. Please try again.',
    },
    'somark-cn': 'SoMark API (China)', 'somark-global': 'SoMark API (Global)',
    'oxr-free': 'OXR Free API', private: 'Private deployment',
  },
}

function validAddress(service, baseURL) {
  try {
    return serviceBaseURL(service || undefined, baseURL)
  } catch {
    return undefined
  }
}

/** A site's sign-in as the plugin last reported it in `signInStatus`; undefined for a site never reported. */
function signInOf(config, site) {
  const status = config.signInStatus?.[site]
  return status?.state ? status : undefined
}

/** The field through which the page asks the plugin for each sign-in action. */
const REQUEST_FIELDS = { signIn: 'loginAttempt', cancel: 'cancelAttempt', signOut: 'logoutAttempt' }

function ServiceSettings({ form, settings, onDismiss, onSaved }) {
  const copy = document.documentElement.lang.toLowerCase().startsWith('zh') ? labels.zh : labels.en
  const subscribe = useCallback(listener => form.subscribe(listener), [form])
  const read = useCallback(() => form.getSnapshot(), [form])
  const snapshot = useSyncExternalStore(subscribe, read)
  const subscribeSettings = useCallback(listener => settings.subscribe(listener), [settings])
  const readSettings = useCallback(() => settings.getSnapshot(), [settings])
  const view = useSyncExternalStore(subscribeSettings, readSettings).view
  const [draft, setDraft] = useState()
  const [status, setStatus] = useState('')
  const [keyDraft, setKeyDraft] = useState('')
  const [replacingKey, setReplacingKey] = useState(false)
  const [method, setMethod] = useState()
  // A sign-in action sent to the plugin and not answered yet; `seen` is the report it waits to replace.
  const [request, setRequest] = useState()
  // The first-run dialog stays open while a sign-in started in it is under way.
  const [engaged, setEngaged] = useState(false)
  // The service the user picked while the current one is configured, waiting for confirmation.
  const [switching, setSwitching] = useState()
  const serviceId = useId()
  const urlId = useId()
  const keyId = useId()
  const methodId = useId()
  const current = snapshot.value ?? {}
  const activation = onDismiss !== undefined

  const currentService = current.service || (current.baseURL
    ? Object.keys(SERVICE_PRESETS).find(service => SERVICE_PRESETS[service] === current.baseURL) ?? 'private'
    : '')
  const currentAddress = validAddress(currentService, current.baseURL)
  const service = draft?.service ?? currentService
  const privateURL = draft?.privateURL ?? (currentService === 'private' ? current.baseURL : '') ?? ''
  const baseURL = service === 'private' ? privateURL : SERVICE_PRESETS[service] ?? ''
  const address = validAddress(service, baseURL)
  const free = address === SERVICE_PRESETS['oxr-free']
  const official = service === 'somark-cn' || service === 'somark-global'
  const site = service === 'somark-global' ? 'global' : 'cn'
  const storedKey = view?.namespaces.find(row => row.ns === entryId)?.secrets?.some(secret =>
    secret.path.length === 1 && secret.path[0] === 'apiKey' && secret.set)
  const keyAddress = storedKey ? current.apiKeyBaseURL || currentAddress : undefined
  const keyConfigured = keyAddress !== undefined && keyAddress === address
  const saving = status === 'saving'
  const canEdit = snapshot.status === 'ready' && snapshot.writable && !saving
  const nextKey = free ? '' : keyDraft.trim()
  const hasChanges = nextKey !== '' || (draft !== undefined && (
    service !== currentService
    || (service === 'private' && (address ?? privateURL.trim()) !== (currentAddress ?? current.baseURL?.trim() ?? ''))
  ))
  const canSave = canEdit && Boolean(service) && hasChanges

  // Of a sign-in and an API key of this site, the one configured later is used, as the plugin decides.
  const signIn = official ? signInOf(current, site) : undefined
  const signedIn = signIn?.state === 'signed-in' || (signIn?.state === 'failed' && signIn.signedInAt > 0)
  const loginInUse = signedIn && (!keyConfigured || (signIn.signedInAt ?? 0) >= (current.apiKeySavedAt ?? 0))
  const inUse = loginInUse ? 'login' : keyConfigured ? 'key' : undefined
  const shownMethod = method ?? inUse ?? 'login'
  const reported = signIn?.updated ?? 0
  const waitingForPlugin = request !== undefined && !request.timedOut

  // What a switch of service has to end: the current service's sign-in and the saved key.
  const currentSite = currentService === 'somark-global' ? 'global' : 'cn'
  const currentSignIn = currentService === 'somark-cn' || currentService === 'somark-global' ? signInOf(current, currentSite) : undefined
  const currentLogin = currentSignIn?.state === 'signed-in' || currentSignIn?.state === 'pending'
    || (currentSignIn?.state === 'failed' && currentSignIn.signedInAt > 0)

  // Any new report of the plugin answers the request the page sent.
  useEffect(() => {
    setRequest(previous => previous !== undefined && previous.seen !== reported ? undefined : previous)
  }, [reported])
  useEffect(() => {
    if (request === undefined || request.timedOut) return undefined
    const timer = setTimeout(() => {
      setRequest(previous => previous === request ? { ...previous, timedOut: true } : previous)
    }, ANSWER_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [request])
  useEffect(() => {
    if (engaged && signIn?.state === 'signed-in') {
      setEngaged(false)
      onSaved?.()
    }
  }, [engaged, signIn?.state])

  if (activation && (current.service || current.baseURL) && !engaged) return null

  function resetDraft() {
    setDraft(undefined)
    setKeyDraft('')
    setReplacingKey(false)
  }

  function startDraft(next) {
    return {
      revision: snapshot.revision,
      base: { service: current.service, baseURL: current.baseURL },
      ...draft,
      ...next,
    }
  }

  function change(service, privateURL) {
    setDraft(startDraft({ service, privateURL }))
    setKeyDraft('')
    setReplacingKey(false)
    setMethod(undefined)
    setStatus('')
  }

  /**
   * The revision a write expects: the draft's, so that an edit made elsewhere meanwhile is not
   * overwritten; the latest one when only the plugin's sign-in reports changed the config since.
   */
  function expectedRevision() {
    if (draft === undefined) return snapshot.revision
    const latest = form.getSnapshot()
    const untouched = latest.value?.service === draft.base.service && latest.value?.baseURL === draft.base.baseURL
    return untouched ? latest.revision : draft.revision
  }

  function selectService(next) {
    if (next !== currentService && (currentLogin || storedKey)) {
      setSwitching(next)
      return
    }
    change(next, privateURL)
  }

  async function confirmSwitch() {
    const next = switching
    setSwitching(undefined)
    if (!canEdit || next === undefined) return
    const nextSite = next === 'somark-global' ? 'global' : next === 'somark-cn' ? 'cn' : ''
    const ops = [
      { op: 'unset', path: ['apiKey'] },
      { op: 'unset', path: ['apiKeyBaseURL'] },
      { op: 'unset', path: ['apiKeySavedAt'] },
      { op: 'set', path: ['loginSite'], value: nextSite },
      { op: 'set', path: ['switchAttempt'], value: String(Date.now()) },
    ]
    // A private deployment is saved once its address is entered.
    if (next !== 'private') {
      ops.push({ op: 'set', path: ['service'], value: next }, { op: 'set', path: ['baseURL'], value: SERVICE_PRESETS[next] })
    }
    setStatus('')
    setMethod(undefined)
    setRequest(nextSite ? { kind: 'signIn', seen: signInOf(current, nextSite)?.updated ?? 0 } : undefined)
    try {
      const success = await form.mutate(ops, snapshot.revision)
      if (!success) throw new Error('Configuration write rejected')
      resetDraft()
      if (next === 'private') change(next, '')
    } catch {
      setRequest(undefined)
      setStatus('failed')
    }
  }

  // The page cannot call the plugin: it asks by writing a fresh value into the action's field.
  async function ask(kind) {
    if (!canEdit || !official) return
    const ops = [
      { op: 'set', path: ['loginSite'], value: site },
      { op: 'set', path: [REQUEST_FIELDS[kind]], value: String(Date.now()) },
    ]
    // Signing in also saves the selected site: its sign-in is used only while that site is the service.
    if (kind === 'signIn') {
      ops.unshift({ op: 'set', path: ['service'], value: service }, { op: 'set', path: ['baseURL'], value: address })
    }
    setStatus('')
    setRequest({ kind, seen: reported })
    try {
      const success = await form.mutate(ops, kind === 'signIn' ? expectedRevision() : undefined)
      if (!success) throw new Error('Configuration write rejected')
      if (kind === 'signIn') {
        resetDraft()
        if (activation) setEngaged(true)
      }
    } catch {
      setDraft(previous => previous && { ...previous, revision: form.getSnapshot().revision })
      setRequest(undefined)
      setStatus('requestFailed')
    }
  }

  async function save(event) {
    event.preventDefault()
    if (!canSave) return
    if (address === undefined) {
      setStatus('invalidURL')
      return
    }
    setStatus('saving')
    try {
      const ops = [
        { op: 'set', path: ['service'], value: service },
        { op: 'set', path: ['baseURL'], value: address },
      ]
      if (nextKey) {
        ops.push({ op: 'set', path: ['apiKey'], value: nextKey })
        ops.push({ op: 'set', path: ['apiKeyBaseURL'], value: address })
        // Of a key and a sign-in, the one configured later is used.
        ops.push({ op: 'set', path: ['apiKeySavedAt'], value: Math.floor(Date.now() / 1000) })
      } else if (keyAddress && !current.apiKeyBaseURL) {
        ops.push({ op: 'set', path: ['apiKeyBaseURL'], value: keyAddress })
      }
      const success = await form.mutate(ops, expectedRevision())
      if (!success) throw new Error('Configuration write rejected')
      resetDraft()
      setMethod(undefined)
      setEngaged(false)
      setStatus('saved')
      onSaved?.()
    } catch {
      setDraft(previous => previous && { ...previous, revision: form.getSnapshot().revision })
      setStatus('failed')
    }
  }

  const inUseTag = <Tag tone="success">{copy.inUse}</Tag>

  // The one thing about the sign-in the user should read first, if any.
  let loginProblem
  if (request?.timedOut) loginProblem = copy.noAnswer
  else if (status === 'requestFailed') loginProblem = copy.requestFailed
  else if (!waitingForPlugin && signIn?.state === 'failed') loginProblem = copy.why[signIn.reason] ?? copy.why.other
  else if (!waitingForPlugin && signIn?.state === 'signed-out' && signIn.reason === 'ended') loginProblem = copy.why.ended
  // A refusal comes with the sign-in service's own words, such as 客户端不可用.
  const problemDetail = loginProblem && signIn?.state === 'failed' && signIn.reason === 'refused' ? signIn.detail : undefined

  let loginBody
  if (waitingForPlugin && request.kind === 'signIn') {
    loginBody = <div style={stateRow}><StateDot state="ongoing" />{copy.starting}</div>
  } else if (signIn?.state === 'pending') {
    loginBody = (
      <>
        <div style={stateRow}><StateDot state="ongoing" />{copy.waiting}</div>
        {signIn.code && (
          <span style={hintText}>
            {copy.code}{' '}
            <strong style={{ fontSize: 14, letterSpacing: 1, color: 'var(--dsw-alias-label-primary)' }}>{signIn.code}</strong>
          </span>
        )}
        {signIn.url && (
          <a href={signIn.url} target="_blank" rel="noopener noreferrer" style={{ ...hintText, color: 'var(--dsw-alias-label-secondary)', textDecoration: 'underline' }}>
            {copy.openPage}
          </a>
        )}
        <div style={actionRow}>
          <Button type="button" variant="ghost" size="sm" onClick={() => ask('cancel')} disabled={!canEdit || waitingForPlugin}>
            {copy.cancelSignIn}
          </Button>
        </div>
      </>
    )
  } else if (signedIn) {
    loginBody = (
      <>
        <div style={stateRow}>
          <StateDot state="done" />
          <span>{copy.signedIn}</span>
          {signIn.project && <span style={{ color: 'var(--dsw-alias-label-secondary)' }}>· {copy.project(signIn.project)}</span>}
          {loginInUse && inUseTag}
        </div>
        {!loginInUse && <span style={hintText}>{copy.keyNewer}</span>}
        <div style={actionRow}>
          <Button type="button" variant="ghost" size="sm" onClick={() => ask('signIn')} disabled={!canEdit || waitingForPlugin}>
            {copy.switchProject}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => ask('signOut')} disabled={!canEdit || waitingForPlugin}>
            {copy.signOut}
          </Button>
        </div>
      </>
    )
  } else {
    loginBody = (
      <>
        <span style={bodyText}>{copy.loginIntro}</span>
        <div style={actionRow}>
          <Button type="button" variant="primary" onClick={() => ask('signIn')} disabled={!canEdit || waitingForPlugin}>
            {copy.signIn}
          </Button>
        </div>
      </>
    )
  }

  const loginPanel = (
    <>
      {loginProblem && (
        <div role="alert" style={{ display: 'grid', gap: 2 }}>
          <span style={errorText}>{loginProblem}</span>
          {problemDetail && <span style={hintText}>{problemDetail}</span>}
        </div>
      )}
      {loginBody}
    </>
  )

  const keyPanel = keyConfigured && !replacingKey ? (
    <>
      <div style={{ ...stateRow, justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <StateDot state="done" />
          {copy.keyConfigured}
          {official && inUse === 'key' && inUseTag}
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={() => setReplacingKey(true)} disabled={!canEdit}>
          {copy.replaceKey}
        </Button>
      </div>
      {official && loginInUse && <span style={hintText}>{copy.loginNewer}</span>}
    </>
  ) : (
    <>
      <Input
        id={keyId}
        type="password"
        aria-label={service === 'private' ? copy.optionalKey : copy.viaKey}
        value={keyDraft}
        onChange={(event) => {
          setKeyDraft(event.target.value)
          setDraft(startDraft({ service, privateURL }))
          setStatus('')
        }}
        placeholder={replacingKey || service === 'private' ? copy.newKey : copy.keyPlaceholder}
        autoComplete="off"
        autoFocus={replacingKey}
        spellCheck={false}
        disabled={!canEdit}
      />
      {official && !keyConfigured && <span style={hintText}>{copy.keyEnvironment}</span>}
      {official && loginInUse && <span style={hintText}>{copy.loginNewer}</span>}
    </>
  )

  const editor = (
    <form onSubmit={save} style={{ display: 'grid', gap: 16, maxWidth: 560 }}>
      <div style={{ display: 'grid', gap: 6 }}>
        <label htmlFor={serviceId} style={fieldLabel}>{copy.field}</label>
        <select
          id={serviceId}
          value={service}
          disabled={!canEdit}
          onChange={event => selectService(event.target.value)}
          data-modal-autofocus
          style={{ ...fieldSurface, color: 'var(--dsw-alias-label-primary)', minHeight: 33, paddingInline: 8, font: 'inherit', fontSize: 14, width: '100%' }}
        >
          <option value="" disabled>{copy.placeholder}</option>
          {SERVICES.map(id => <option key={id} value={id}>{copy[id]}</option>)}
        </select>
        {service && service !== 'private' && <span style={hintText}>{copy.address(baseURL)}</span>}
      </div>

      {service === 'private' && (
        <>
          <div style={{ display: 'grid', gap: 6 }}>
            <label htmlFor={urlId} style={fieldLabel}>{copy.privateAddress}</label>
            <Input
              id={urlId}
              value={baseURL}
              disabled={!canEdit}
              placeholder="http://localhost:8080/api/v1"
              onChange={event => change(service, event.target.value)}
              spellCheck={false}
            />
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            <span style={fieldLabel}>{copy.optionalKey}</span>
            {keyPanel}
          </div>
        </>
      )}

      {free && <span style={bodyText}>{copy.free}</span>}

      {official && (
        <div role="group" aria-labelledby={`${methodId}-heading`} style={{ display: 'grid', gap: 8 }}>
          <span id={`${methodId}-heading`} style={fieldLabel}>{copy.connection}</span>
          <SegmentedControl
            id={methodId}
            label={copy.connectionLabel}
            value={shownMethod}
            options={[
              { value: 'login', label: copy.viaLogin },
              { value: 'key', label: copy.viaKey },
            ]}
            onChange={(next) => {
              setMethod(next)
              setStatus('')
            }}
          />
          <div id={`${methodId}-${shownMethod}-panel`} role="tabpanel" aria-labelledby={`${methodId}-${shownMethod}`} style={panelSurface}>
            {shownMethod === 'login' ? loginPanel : keyPanel}
          </div>
        </div>
      )}

      {snapshot.status === 'unavailable' || snapshot.status === 'ready' && !snapshot.writable
        ? <span role="status" style={hintText}>{copy.unavailable}</span> : null}
      {(status === 'failed' || status === 'invalidURL') && <span role="alert" style={errorText}>{copy[status]}</span>}
      {(activation || hasChanges || replacingKey || saving) && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
          <Button type="button" variant="ghost" onClick={activation ? onDismiss : () => {
            resetDraft()
            setStatus('')
          }} disabled={saving}>{activation ? copy.later : copy.cancel}</Button>
          {/* Signing in saves the service itself; a save is for a key, an address, or a service of its own. */}
          {(!official || shownMethod === 'key' || hasChanges || saving) && (
            <Button type="submit" variant="primary" disabled={!canSave}>{saving ? copy.saving : copy.save}</Button>
          )}
        </div>
      )}
      {switching !== undefined && (
        <Modal open title={copy.switchTitle(copy[switching])} closeLabel={copy.close} onClose={() => setSwitching(undefined)}>
          <div style={{ display: 'grid', gap: 8 }}>
            <span style={bodyText}>{copy.switchIntro(copy[currentService])}</span>
            {currentLogin && <span style={bodyText}>· {copy.switchSignOut}</span>}
            {storedKey && <span style={bodyText}>· {copy.switchKey}</span>}
            {(switching === 'somark-cn' || switching === 'somark-global') && <span style={bodyText}>{copy.switchThenLogin}</span>}
            <span style={hintText}>{copy.switchEnv}</span>
            <div style={{ ...actionRow, justifyContent: 'flex-end', marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={() => setSwitching(undefined)}>{copy.cancel}</Button>
              <Button type="button" variant="primary" onClick={confirmSwitch}>
                {switching === 'somark-cn' || switching === 'somark-global' ? copy.switchConfirmLogin : copy.switchConfirm}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {status === 'saved' ? copy.saved : ''}
      </span>
    </form>
  )

  return activation
    ? <Modal open title={copy.title} closeLabel={copy.close} onClose={saving ? () => {} : onDismiss}>{editor}</Modal>
    : <section style={{ display: 'grid', gap: 12 }} aria-label={copy.title}>{editor}</section>
}

export const inject = ['slots', 'configForms']

export function apply(ctx) {
  const form = ctx.configForms.get(entryId)
  const settings = ctx.configForms.describe()
  const activationSlot = 'plugins.bundle.activation'
  const configurationSlot = 'plugins.bundle.config'
  ctx.effect(() => ctx.slots.inject(activationSlot, () => ctx.slots.register(
    { name: activationSlot, id: packageName, key: packageName },
    ({ onDismiss, onOpenDetails }) => <ServiceSettings form={form} settings={settings} onDismiss={onDismiss} onSaved={onOpenDetails} />,
  )))
  ctx.effect(() => ctx.slots.inject(configurationSlot, () => ctx.slots.register(
    { name: configurationSlot, id: packageName, key: packageName },
    () => <ServiceSettings form={form} settings={settings} />,
  )))
}
