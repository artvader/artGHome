import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    proxy: {
      // Proxy for GNews API to avoid CORS issues in development
      '/api/gnews': {
        target: 'https://gnews.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/gnews/, '/api/v4'),
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('GNews proxy error', err)
          })
        }
      },
      // Proxy for mediastack API
      '/api/mediastack': {
        target: 'https://api.mediastack.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/mediastack/, '/v1')
      }
    }
  }
})

