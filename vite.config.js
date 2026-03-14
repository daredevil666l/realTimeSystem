import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Базовый путь для Electron production build (относительный)
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Одна сборка для всего (без разбиения на chunk'и для Electron)
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
  server: {
    port: 5173,
  },
})
