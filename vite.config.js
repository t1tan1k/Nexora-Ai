import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'

// Serves the Vercel function in api/chat.js during `npm run dev`,
// so the real AI also works locally (put GEMINI_API_KEY or ANTHROPIC_API_KEY in .env.local).
function devApi() {
  return {
    name: 'nexora-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        const { default: handler } = await server.ssrLoadModule('/api/chat.js')
        await handler(req, res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'ANTHROPIC_API_KEY', 'AI_PROVIDER']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }
  // `npm run preview` sends the same security headers as Vercel, so they can be tested locally.
  const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
  const previewHeaders = Object.fromEntries(vercel.headers[0].headers.filter((h) => h.key !== 'Strict-Transport-Security').map((h) => [h.key, h.value]))
  return {
    plugins: [react(), devApi()],
    preview: { headers: previewHeaders },
    build: {
      rollupOptions: {
        output: {
          // Long-lived vendor chunks: they change rarely, so browsers keep them cached between deploys.
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('@supabase')) return 'supabase'
            if (id.includes('lucide-react')) return 'icons'
            if (id.includes('react')) return 'react'
          },
        },
      },
    },
  }
})
