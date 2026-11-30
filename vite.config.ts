import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { logoGenerator } from './logoGenerator.js'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'CLOUDFLARE_')
  return {
    base: command === 'build' || isPreview ? '/Tramas/app/' : '/',
    plugins: [react(), tailwindcss(), logoGenerator(env.CLOUDFLARE_ACCOUNT_ID, env.CLOUDFLARE_API_TOKEN)],
  }
})
