import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { imagetools } from 'vite-imagetools'

export default defineConfig({
  base: process.env.SUITE_BASE ?? './',
  plugins: [imagetools()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        tutorial: resolve(import.meta.dirname, 'tutorial/index.html'),
      },
    },
  },
})