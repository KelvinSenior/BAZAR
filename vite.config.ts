import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // legacy/ holds the archived prototype; keep the dev server from scanning it.
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/legacy/**', '**/e2e/shots/**'] } },
  test: { include: ['src/**/*.test.ts'] },
})
