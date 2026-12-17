import React, { useCallback, useId, useState, useSyncExternalStore } from 'react'
import { Button, Input, Modal, StateDot } from '@deepseek-ai/dsh-client-ui-primitives'
import { SERVICES, SERVICE_PRESETS, serviceBaseURL } from '../src/services.ts'

const packageName = 'dsh-tool-somark'
const entryId = 'tool-somark'
const fieldSurface = {
  border: '0.5px solid var(--dsw-alias-border-l4)',
  borderRadius: 'var(--dsw-radius-md)',
  background: 'var(--dsw-alias-bg-layer-1)',
}

const labels = {
  zh: {
    title: '选择文档解析服务', field: '解析服务', placeholder: '请选择', close: '关闭',
    later: '稍后设置', cancel: '取消', save: '保存', saving: '保存中', saved: '已保存',
    noKey: '无需 API Key', keyConfigured: '已配置', replaceKey: '更换',
    optionalKey: 'API Key（选填）', keyPlaceholder: '输入所选站点的 API Key',
    keyEnvironment: '也可通过 SOMARK_API_KEY 配置。', newKey: '输入新的 API Key',
    invalidURL: '请输入有效的 HTTP 或 HTTPS 接口服务地址。',
    failed: '保存失败，请重试。', unavailable: '当前配置不可编辑。',
    signIn: '登录并选择项目', signingIn: '正在打开浏览器，请在页面上登录并选择项目。',
    signInFailed: '登录没有发起，请重试。',
    signOut: '退出登录', signedOut: '已退出登录。', signOutFailed: '退出登录没有完成，请重试。',
    'somark-cn': 'SoMark API 国内站', 'somark-global': 'SoMark API 海外站',
    'oxr-free': 'OXR Free API', private: '私有化部署',
  },
  en: {
    title: 'Choose a document parsing service', field: 'Parsing service', placeholder: 'Select a service', close: 'Close',
    later: 'Set up later', cancel: 'Cancel', save: 'Save', saving: 'Saving', saved: 'Saved',
    noKey: 'No API key required', keyConfigured: 'Configured', replaceKey: 'Replace',
    optionalKey: 'API Key (optional)', keyPlaceholder: 'Enter the API key for this site',
    keyEnvironment: 'You can also set SOMARK_API_KEY.', newKey: 'Enter a new API key',
    invalidURL: 'Enter a valid HTTP or HTTPS API address.',
    failed: 'Could not save. Please try again.', unavailable: 'This configuration is read-only.',
    signIn: 'Sign in and choose a project', signingIn: 'Opening the browser. Sign in there and choose a project.',
    signInFailed: 'Could not start sign-in. Please try again.',
    signOut: 'Sign out', signedOut: 'Signed out.', signOutFailed: 'Could not sign out. Please try again.',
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
  const serviceId = useId()
  const urlId = useId()
  const keyId = useId()
  const current = snapshot.value ?? {}
  const activation = onDismiss !== undefined
  if (activation && (current.service || current.baseURL)) return null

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

  function resetDraft() {
    setDraft(undefined)
    setKeyDraft('')
    setReplacingKey(false)
  }

  function change(service, privateURL) {
    setDraft({ service, privateURL, revision: draft?.revision ?? snapshot.revision })
    setKeyDraft('')
    setReplacingKey(false)
    setStatus('')
  }

  // Signing in also saves the selected site: its sign-in is used only while that site is the service.
  async function signIn() {
    if (!canEdit || !official) return
    setStatus('signingIn')
    try {
      const success = await form.mutate([
        { op: 'set', path: ['service'], value: service },
        { op: 'set', path: ['baseURL'], value: address },
        { op: 'set', path: ['loginSite'], value: service === 'somark-global' ? 'ai' : 'cn' },
        { op: 'set', path: ['loginAttempt'], value: String(Date.now()) },
      ], draft?.revision ?? snapshot.revision)
      if (!success) throw new Error('Configuration write rejected')
      resetDraft()
    } catch {
      setStatus('signInFailed')
    }
  }

  async function signOut() {
    if (!canEdit || !official) return
    try {
      const success = await form.mutate([
        { op: 'set', path: ['loginSite'], value: service === 'somark-global' ? 'ai' : 'cn' },
        { op: 'set', path: ['logoutAttempt'], value: String(Date.now()) },
      ], draft?.revision ?? snapshot.revision)
      if (!success) throw new Error('Configuration write rejected')
      setStatus('signedOut')
    } catch {
      setStatus('signOutFailed')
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
      const success = await form.mutate(ops, draft?.revision ?? snapshot.revision)
      if (!success) throw new Error('Configuration write rejected')
      resetDraft()
      setStatus('saved')
      onSaved?.()
    } catch {
      setDraft(previous => previous && { ...previous, revision: form.getSnapshot().revision })
      setStatus('failed')
    }
  }

  const editor = (
    <form onSubmit={save} style={{ display: 'grid', gap: 12, maxWidth: 560 }}>
      <label htmlFor={serviceId}>{copy.field}</label>
      <select
        id={serviceId}
        value={service}
        disabled={!canEdit}
        onChange={event => change(event.target.value, privateURL)}
        data-modal-autofocus
        style={{ ...fieldSurface, color: 'var(--dsw-alias-label-primary)', minHeight: 33, paddingInline: 8, font: 'inherit', fontSize: 14, width: '100%' }}
      >
        <option value="" disabled>{copy.placeholder}</option>
        {SERVICES.map(id => <option key={id} value={id}>{copy[id]}</option>)}
      </select>
      {service && (
        <>
          <label htmlFor={urlId}>baseURL</label>
          <Input
            id={urlId}
            value={baseURL}
            readOnly={service !== 'private'}
            disabled={!canEdit}
            placeholder="http://localhost:8080/api/v1"
            onChange={event => change(service, event.target.value)}
            spellCheck={false}
          />
          {free ? <span>{copy.noKey}</span> : (
            <>
              <label htmlFor={!keyConfigured || replacingKey ? keyId : undefined}>
                {service === 'private' ? copy.optionalKey : 'API Key'}
              </label>
              {keyConfigured && !replacingKey ? (
                <div style={{ ...fieldSurface, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', minHeight: 32, paddingInline: 8 }}>
                  <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 14, color: 'var(--dsw-alias-label-secondary)' }}>
                    <StateDot state="done" />
                    {copy.keyConfigured}
                  </span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setReplacingKey(true)} disabled={!canEdit}>
                    {copy.replaceKey}
                  </Button>
                </div>
              ) : (
                <>
                  <Input
                    id={keyId}
                    type="password"
                    value={keyDraft}
                    onChange={event => {
                      setKeyDraft(event.target.value)
                      setDraft(previous => previous ?? { service, privateURL, revision: snapshot.revision })
                      setStatus('')
                    }}
                    placeholder={replacingKey || service === 'private' ? copy.newKey : copy.keyPlaceholder}
                    autoComplete="off"
                    autoFocus={replacingKey}
                    spellCheck={false}
                    disabled={!canEdit}
                  />
                  {service !== 'private' && !keyConfigured && <span>{copy.keyEnvironment}</span>}
                </>
              )}
              {official && (
                <>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <Button type="button" variant="ghost" onClick={signIn} disabled={!canEdit || status === 'signingIn'}>
                      {copy.signIn}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={signOut} disabled={!canEdit}>
                      {copy.signOut}
                    </Button>
                  </div>
                  {(status === 'signingIn' || status === 'signedOut') && <span role="status">{copy[status]}</span>}
                </>
              )}
            </>
          )}
        </>
      )}
      {snapshot.status === 'unavailable' || snapshot.status === 'ready' && !snapshot.writable
        ? <span role="status">{copy.unavailable}</span> : null}
      {(status === 'failed' || status === 'invalidURL' || status === 'signInFailed' || status === 'signOutFailed') && <span role="alert">{copy[status]}</span>}
      {(activation || hasChanges || replacingKey || saving) && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
          <Button type="button" variant="ghost" onClick={activation ? onDismiss : () => {
            resetDraft()
            setStatus('')
          }} disabled={saving}>{activation ? copy.later : copy.cancel}</Button>
          <Button type="submit" variant="primary" disabled={!canSave}>{saving ? copy.saving : copy.save}</Button>
        </div>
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
