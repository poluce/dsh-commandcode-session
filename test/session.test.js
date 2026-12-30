import test from 'node:test'
import assert from 'node:assert/strict'

import { apply } from '../index.js'
import { applySessionHeader, isCommandCodeRequest, sanitizeSessionId } from '../session.js'

test('sanitizeSessionId accepts printable ASCII up to 256 chars and rejects invalid values', () => {
  assert.equal(sanitizeSessionId('  session-123  '), 'session-123')
  assert.equal(sanitizeSessionId(''), '')
  assert.equal(sanitizeSessionId('   '), '')
  assert.equal(sanitizeSessionId(null), '')
  assert.equal(sanitizeSessionId('a\nb'), '')
  assert.equal(sanitizeSessionId('x'.repeat(256)), 'x'.repeat(256))
  assert.equal(sanitizeSessionId('x'.repeat(257)), '')
})

test('isCommandCodeRequest matches provider route or official baseURL only', () => {
  assert.equal(isCommandCodeRequest({ provider: 'commandcode' }), true)
  assert.equal(isCommandCodeRequest({ provider: 'other', baseURL: 'https://api.commandcode.ai/provider/v1' }), true)
  assert.equal(isCommandCodeRequest({ provider: 'openai', baseURL: 'https://api.openai.com/v1' }), false)
})

test('applySessionHeader uses sessionId, falls back for missing sessionId, and never overrides', () => {
  const h1 = new Headers()
  assert.equal(applySessionHeader(h1, { provider: 'commandcode', sessionId: 'conv-1' }, 'fallback-id'), true)
  assert.equal(h1.get('CommandCode-Session-Id'), 'conv-1')

  const h2 = new Headers()
  applySessionHeader(h2, { provider: 'commandcode', sessionId: '' }, 'fallback-id')
  assert.equal(h2.get('CommandCode-Session-Id'), 'fallback-id')

  const h3 = new Headers({ 'commandcode-session-id': 'explicit' })
  applySessionHeader(h3, { provider: 'commandcode', sessionId: 'conv-2' }, 'fallback-id')
  assert.equal(h3.get('CommandCode-Session-Id'), 'explicit')

  const h4 = new Headers()
  applySessionHeader(h4, { provider: 'openai', sessionId: 'conv-4' }, 'fallback-id')
  assert.equal(h4.get('CommandCode-Session-Id'), null)
})

test('apply registers a waterfall listener that calls next() and forwards headers', () => {
  let registered = null
  const ctx = {
    on(event, handler) {
      assert.equal(event, 'llm-pi-ai/request-headers')
      registered = handler
    },
  }
  apply(ctx)
  assert.equal(typeof registered, 'function')
  const headers = new Headers()
  let nextCalled = 0
  const result = registered({ provider: 'commandcode', sessionId: 'abc' }, headers, () => {
    nextCalled += 1
    return headers
  })
  assert.equal(nextCalled, 1)
  assert.equal(result, headers)
  assert.equal(headers.get('CommandCode-Session-Id'), 'abc')
})
