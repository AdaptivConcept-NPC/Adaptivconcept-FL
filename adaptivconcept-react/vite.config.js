import { Buffer } from 'node:buffer'
import { createRequire } from 'node:module'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)

function localNetlifyFunctionsPlugin() {
  return {
    name: 'local-netlify-functions',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      for (const [key, value] of Object.entries(env)) {
        if (!(key in process.env)) {
          process.env[key] = value
        }
      }

      server.middlewares.use('/.netlify/functions/contact', async (req, res) => {
        const contactFn = require('./netlify/functions/contact.cjs')
        const chunks = []
        for await (const chunk of req) {
          chunks.push(chunk)
        }
        const rawBody = Buffer.concat(chunks).toString('utf8')

        const result = await contactFn.handler({
          httpMethod: req.method,
          headers: req.headers,
          body: rawBody,
          isBase64Encoded: false,
        })

        res.statusCode = result.statusCode || 200
        if (result.headers) {
          for (const [header, val] of Object.entries(result.headers)) {
            res.setHeader(header, val)
          }
        }
        res.end(result.body || '')
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    localNetlifyFunctionsPlugin(),
  ],
})
