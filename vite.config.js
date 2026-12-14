import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // The AI chat server (must come FIRST: the first matching rule wins)
      '/api/ai': 'http://127.0.0.1:4310',
      // Everything else under /api goes to the login / main API
      '/api': 'http://127.0.0.1:4000',
    },
  },
})