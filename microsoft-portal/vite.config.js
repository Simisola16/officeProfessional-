import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/ms-portal/',
  envDir: '..',
  plugins: [react()],
  build: {
    outDir: '../public/ms-portal',
    emptyOutDir: true,
  },
})
