import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  server: {
    fs: { allow: ['.', fileURLToPath(new URL('../results', import.meta.url))] },
  },
  build: { chunkSizeWarningLimit: 1600 },
})
