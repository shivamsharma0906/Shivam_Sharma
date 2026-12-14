/* global process */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const SERVER_ENV_KEYS = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'GEMINI_EMBEDDING_MODEL',
  'CHAT_ALLOWED_ORIGINS',
  'CHAT_RATE_LIMIT_MAX',
  'GITHUB_TOKEN',
]

function syncServerEnv() {
  const rootDir = path.dirname(fileURLToPath(import.meta.url))
  const dirs = [path.resolve(rootDir, '..'), rootDir]
  for (const dir of dirs) {
    const env = loadEnv('development', dir, '')
    for (const k of SERVER_ENV_KEYS) {
      if (env[k] && (!process.env[k] || process.env[k] === 'your_gemini_api_key_here')) {
        process.env[k] = env[k]
      }
    }
  }
}

function localChatApiPlugin() {
  return {
    name: 'local-api-chat-middleware',
    configureServer(server) {
      syncServerEnv()

      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            syncServerEnv()
          }
          const mod = await import('./api/chat.js')
          const expressLikeRes = {
            get headersSent() { return res.headersSent },
            get writableEnded() { return res.writableEnded },
            get writableFinished() { return res.writableFinished },
            on: (ev, fn) => res.on(ev, fn),
            off: (ev, fn) => res.off(ev, fn),
            removeListener: (ev, fn) => res.removeListener(ev, fn),
            setHeader: (k, v) => res.setHeader(k, v),
            writeHead: (code, headers) => res.writeHead(code, headers),
            flushHeaders: () => typeof res.flushHeaders === 'function' && res.flushHeaders(),
            write: (chunk) => res.write(chunk),
            end: (chunk) => res.end(chunk),
            status: (code) => {
              res.statusCode = code
              return expressLikeRes
            },
            json: (obj) => {
              if (!res.headersSent) res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(obj))
              return expressLikeRes
            },
          }
          await mod.default(req, expressLikeRes)
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'dev_api_error', message: err?.message }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localChatApiPlugin()],
  build: {
    chunkSizeWarningLimit: 950,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules/@react-three')) {
            return 'vendor-three'
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion'
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
})
