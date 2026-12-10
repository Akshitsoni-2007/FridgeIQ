export function resolveApiBaseUrl(value, production) {
  const raw = value?.trim() || (production ? '' : 'http://localhost:5000')
  const url = URL.canParse(raw) ? new URL(raw) : null
  if (!url || !['http:', 'https:'].includes(url.protocol) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      raw.replace(/\/+$/, '') !== url.origin) {
    throw new Error('VITE_API_BASE_URL must be an HTTP or HTTPS origin without credentials, path, query or fragment.')
  }
  if (production && (url.protocol !== 'https:' ||
      /^(localhost\.?|.*\.localhost\.?|127\..*|\[::1\]|0\.0\.0\.0)$/i.test(url.hostname))) {
    throw new Error('Production requires a deployed HTTPS API origin.')
  }
  return url.origin
}