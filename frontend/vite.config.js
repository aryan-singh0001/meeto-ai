import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path';



// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'index.html'),
        content: resolve(__dirname, 'src/content/content.js'),
        background: resolve(__dirname, 'src/background/background.js'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          // Keep content and background script names clean for the manifest
          return chunkInfo.name === 'content' || chunkInfo.name === 'background' ? '[name].js'
          : 'assets/[name]-[hash].js'
        }
      }
    }
  }
})
