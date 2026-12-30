import { randomUUID } from 'node:crypto'
import { applySessionHeader } from './session.js'

export const name = 'dsh-commandcode-session'

/**
 * Register the header injector on llm-pi-ai's request-headers waterfall.
 * Cordis disposes ctx.on listeners automatically when this plugin's fiber stops.
 */
export function apply(ctx) {
  const fallbackSessionId = randomUUID()
  ctx.on('llm-pi-ai/request-headers', (request, headers, next) => {
    applySessionHeader(headers, request, fallbackSessionId)
    return next()
  })
}
