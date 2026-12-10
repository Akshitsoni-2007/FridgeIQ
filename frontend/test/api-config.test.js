import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveApiBaseUrl } from '../src/lib/api-config.js'

test('development defaults to local API', () => {
  assert.equal(resolveApiBaseUrl(undefined, false), 'http://localhost:5000')
})
test('production accepts a deployed HTTPS origin', () => {
  assert.equal(resolveApiBaseUrl('https://api.example.com/', true), 'https://api.example.com')
})
test('production rejects missing, insecure and loopback origins', () => {
  for (const value of [undefined, '', 'http://api.example.com', 'https://localhost', 'https://127.0.0.1', 'https://[::1]']) {
    assert.throws(() => resolveApiBaseUrl(value, true))
  }
})
test('rejects credentials, paths, queries, fragments and invalid schemes', () => {
  for (const value of ['https://user:pass@example.com', 'https://example.com/api', 'https://example.com?q=1', 'https://example.com/#x', 'file:///tmp', 'invalid']) {
    assert.throws(() => resolveApiBaseUrl(value, false))
  }
})