import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.resolve(__dirname, 'src')

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const drupalUrl = env.VITE_DRUPAL_URL || 'http://localhost:8000'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': srcDir,
        '@/components': path.resolve(srcDir, 'components'),
        '@/features':   path.resolve(srcDir, 'features'),
        '@/pages':      path.resolve(srcDir, 'pages'),
        '@/services':   path.resolve(srcDir, 'services'),
        '@/lib':        path.resolve(srcDir, 'lib'),
        '@/data':       path.resolve(srcDir, 'data'),
        '@/hooks':      path.resolve(srcDir, 'hooks'),
        '@/assets':     path.resolve(srcDir, 'assets'),
      },
    },
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: drupalUrl,
          changeOrigin: true,
          secure: drupalUrl.startsWith('https'),
          rewrite: (path) => path.replace(/^\/api/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('referer');
              proxyReq.removeHeader('cookie');
              proxyReq.removeHeader('sec-fetch-site');
              proxyReq.removeHeader('sec-fetch-mode');
              proxyReq.removeHeader('sec-fetch-dest');
              proxyReq.removeHeader('sec-ch-ua');
              proxyReq.removeHeader('sec-ch-ua-mobile');
              proxyReq.removeHeader('sec-ch-ua-platform');
              proxyReq.removeHeader('content-type');
              proxyReq.setHeader('Accept', 'application/vnd.api+json');
              proxyReq.setHeader('X-Requested-With', 'XMLHttpRequest');
              proxyReq.setHeader('User-Agent', 'ViteProxy/1.0');
            });
          },
        },

        // ── Static files (images, documents) from Drupal ──────────────────
        '/sites': {
          target: drupalUrl,
          changeOrigin: true,
          secure: drupalUrl.startsWith('https'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('referer');
              proxyReq.removeHeader('sec-fetch-site');
              proxyReq.removeHeader('sec-fetch-mode');
              proxyReq.removeHeader('sec-fetch-dest');
              proxyReq.removeHeader('sec-ch-ua');
              proxyReq.removeHeader('sec-ch-ua-mobile');
              proxyReq.removeHeader('sec-ch-ua-platform');
              proxyReq.setHeader('User-Agent', 'ViteProxy/1.0');
            });
          },
        },

        '/webform-file-upload': {
          target: drupalUrl,
          changeOrigin: true,
          secure: drupalUrl.startsWith('https'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('origin');
              proxyReq.removeHeader('referer');
              proxyReq.removeHeader('sec-fetch-site');
              proxyReq.removeHeader('sec-fetch-mode');
              proxyReq.removeHeader('sec-fetch-dest');
              proxyReq.removeHeader('sec-ch-ua');
              proxyReq.removeHeader('sec-ch-ua-mobile');
              proxyReq.removeHeader('sec-ch-ua-platform');
              proxyReq.setHeader('X-Requested-With', 'XMLHttpRequest');
              proxyReq.setHeader('User-Agent', 'ViteProxy/1.0');
            });
          },
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      manifest: true,
    },
  }
})