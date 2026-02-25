import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://task-manager-backend-m94ikpv4a-rahul-yadavs-projects-f4d4be34.vercel.app',
        changeOrigin: true,
      },
    },
  },
})
