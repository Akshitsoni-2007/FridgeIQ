import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createContentSecurityPolicy } from '../src/lib/content-security-policy.js'
import { readFileSync } from 'node:fs'

test('CSP restricts scripts and connections to intended origins', () => {
  const directives = createContentSecurityPolicy('https://api.example.com').split('; ')
  assert.ok(directives.includes("script-src 'self'"))
  assert.ok(directives.includes("connect-src 'self' https://api.example.com"))
  assert.ok(directives.includes("object-src 'none'"))
  assert.ok(directives.includes("style-src 'self' 'unsafe-inline'"))
})

test('Vercel configuration provides security headers and SPA fallback', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.equal(config.outputDirectory, 'dist')
  assert.equal(config.rewrites[0].destination, '/index.html')
  const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]))
  assert.equal(headers['X-Frame-Options'], 'DENY')
  assert.equal(headers['X-Content-Type-Options'], 'nosniff')
  assert.equal(headers['Referrer-Policy'], 'no-referrer')
  assert.ok(headers['Strict-Transport-Security'])
})