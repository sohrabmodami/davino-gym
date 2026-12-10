import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'

const pkg = JSON.parse(readFileSync('./package.json', 'utf8'))
const buildDate = new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' })

export default defineConfig({
  plugins: [react()],
  define: {
    // نسخه و تاریخ build در زمان ساخت تزریق می‌شوند (برای نمایش در فوتر)
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  server: {
    // در حالت توسعه، درخواست‌های /api به سرور Node (پورت ۳۰۰۱) فوروارد می‌شوند
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
