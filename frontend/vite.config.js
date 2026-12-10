import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolveApiBaseUrl } from './src/lib/api-config.js'
import { createContentSecurityPolicy } from './src/lib/content-security-policy.js'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const production = command === 'build'
  const apiOrigin = resolveApiBaseUrl(env.VITE_API_BASE_URL, production)
  const securityPolicy = {
    name: 'fridgeiq-production-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return [{
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: createContentSecurityPolicy(apiOrigin)
          },
          injectTo: 'head-prepend'
        }]
      }
    }
  }
  return { plugins: [react(), tailwindcss(), securityPolicy] }
})