import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { GET as apiNoticias } from './api/noticias.ts'

/**
 * Em desenvolvimento (npm run dev) não existe a função serverless da Vercel.
 * Este plugin responde /api/noticias usando o mesmo código, para o site funcionar igual.
 */
function apiLocal(): Plugin {
  return {
    name: 'nbarazo-api-local',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.GNEWS_API_KEY) process.env.GNEWS_API_KEY = env.GNEWS_API_KEY
      server.middlewares.use('/api/noticias', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end()
          return
        }
        const resposta = await apiNoticias(new Request(`http://localhost${req.originalUrl ?? req.url}`))
        res.statusCode = resposta.status
        resposta.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(await resposta.text())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  build: {
    // o three.js sozinho tem ~550 kB (136 kB com gzip) e só carrega nas páginas 3D
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // three.js num arquivo próprio: só é baixado nas páginas com 3D e fica em cache
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] },
      },
    },
  },
  plugins: [
    apiLocal(),
    react(),
    tailwindcss(),
    // PWA: deixa o site instalável (ícone na tela inicial) e funcionando com internet fraca
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'NBARazo · O portal do basquete',
        short_name: 'NBARazo',
        description: 'Jogos ao vivo, classificação, times, lendas e notícias do basquete.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#080d19',
        theme_color: '#080d19',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // o site em si fica em cache (abre na hora); rotas do React caem no index.html
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        // o three.js fica num pacote separado; não precisa ir para o cache inicial
        globIgnores: ['**/three-*.js', '**/CenaBola-*.js', '**/JogoArremesso-*.js', '**/texturas-*.js'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            // notícias agregadas pela nossa função: rede primeiro, cache se estiver offline
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/api/noticias'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'nbarazo-noticias',
              networkTimeoutSeconds: 6,
              expiration: { maxEntries: 6, maxAgeSeconds: 60 * 60 * 12 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // pacotes 3D: baixados só quando usados e guardados depois
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/assets\/.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'nbarazo-modulos', expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
          {
            // dados da ESPN: tenta a internet primeiro; se estiver fora do ar, usa o último resultado salvo
            urlPattern: /^https:\/\/site(\.web)?\.api\.espn\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'espn-api',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 6 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // logos e fotos: mostra o salvo na hora e atualiza em segundo plano
            urlPattern: /^https:\/\/a\.espncdn\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'espn-imagens',
              expiration: { maxEntries: 250, maxAgeSeconds: 60 * 60 * 24 * 14 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
