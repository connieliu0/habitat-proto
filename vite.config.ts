import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src')

// GitHub Pages serves the site from /<repo>/, so built asset URLs need that prefix.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/habitat-proto/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': src } },
}))
