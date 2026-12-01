import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Caminhos relativos permitem carregar os arquivos corretamente no Electron (file://).
  base: './',
  plugins: [react()],
})
