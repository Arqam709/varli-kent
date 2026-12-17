import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { publicPageHeads } from './scripts/routeHeads.mjs'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    publicPageHeads,
  ],

  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
})
