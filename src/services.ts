/** Services offered by the SoMark setup screen and profile configuration. */
export const SERVICE_PRESETS = {
  'somark-cn': 'https://somark.cn/api/v1',
  'somark-global': 'https://somark.ai/api/v1',
  'oxr-free': 'https://free-oxr.somark.cn/api/v1',
} as const

export const SERVICES = ['somark-cn', 'somark-global', 'oxr-free', 'private'] as const
export type SomarkService = typeof SERVICES[number]

/** Resolve a service selection or an existing profile's explicit baseURL. */
export function serviceBaseURL(service?: SomarkService, baseURL?: string): string {
  if (service !== undefined && service !== 'private') return SERVICE_PRESETS[service]
  if (service === undefined && !baseURL?.trim()) return SERVICE_PRESETS['somark-cn']

  const url = URL.parse(baseURL?.trim() ?? '')
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Enter an absolute HTTP or HTTPS API base URL without credentials, a query, or a fragment.')
  }
  return url.href.replace(/\/+$/, '')
}
