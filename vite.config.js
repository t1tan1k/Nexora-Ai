import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Serves the Vercel function in api/chat.js during `npm run dev`,
// so the real AI also works locally (put ANTHROPIC_API_KEY in .env.local).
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
  if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY
  return { plugins: [react(), devApi()] }
})
