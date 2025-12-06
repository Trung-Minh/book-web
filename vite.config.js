import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
  server: {
    port: 8017,
    open: true,

    // 3. Cấu hình Proxy
    proxy: {
      '/api': {
        target: 'http://localhost:8017',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Tách các thư viện lớn ra khỏi file main.js để tải trang nhanh hơn
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@mui')) return 'mui'
            if (id.includes('react')) return 'vendor'
          }
        }
      }
    }
  },
  resolve: {
    alias: [{ find: '~', replacement: '/src' }]
  }
})
