import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import dandiChat from './server/dandiChat.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // ANTHROPIC_API_KEY는 서버에서만 사용 (VITE_로 시작하지 않으므로 브라우저 코드에 들어가지 않음)
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), dandiChat({ apiKey: env.ANTHROPIC_API_KEY })],
  }
})
