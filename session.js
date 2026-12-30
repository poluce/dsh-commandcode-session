export const SESSION_HEADER = 'CommandCode-Session-Id'

/**
 * Accept printable ASCII up to 256 chars, matching CommandCode's documented rule.
 * Rejects empty strings, whitespace-only values, and control characters.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeSessionId(value) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  if (!text || text.length > 256) return ''
  return /^[\x20-\x7e]+$/.test(text) ? text : ''
}

/**
 * Whether this pi-ai call targets CommandCode's Provider API.
 *
 * @param {{ provider?: unknown, baseURL?: unknown }} request
 */
export function isCommandCodeRequest(request) {
  const provider = String(request?.provider ?? '').toLowerCase()
  const baseURL = String(request?.baseURL ?? '').toLowerCase()
  return provider.includes('commandcode') || baseURL.includes('commandcode.ai')
}

/**
 * Apply CommandCode-Session-Id to a request's Headers instance.
 * Prefers the DSH conversation sessionId; uses fallbackSessionId only for
 * sessionless internal calls. Never overwrites an explicitly provided header.
 *
 * @param {Headers} headers
 * @param {{ provider?: unknown, baseURL?: unknown, sessionId?: unknown }} request
 * @param {string} fallbackSessionId
 */
export function applySessionHeader(headers, request, fallbackSessionId) {
  if (!headers || typeof headers.set !== 'function') return false
  if (!isCommandCodeRequest(request)) return false
  if (typeof headers.has === 'function' && headers.has(SESSION_HEADER)) return false
  const sessionId = sanitizeSessionId(request?.sessionId) || fallbackSessionId
  headers.set(SESSION_HEADER, sessionId)
  return true
}
