import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg}'],
        runtimeCaching: [{
          urlPattern: /^https?:\/\/100\.119\.26\.69:21000\/api\/.*/i,
          handler: 'NetworkFirst',
          options: { cacheName: 'api-cache' },
        }],
      },
      manifest: {
        name: 'Job Tracker',
        short_name: 'JobTracker',
        description: 'Seguimiento de candidaturas de empleo',
        start_url: '/',
        display: 'standalone',
        background_color: '#fafaf9',
        theme_color: '#2f9f7a',
        icons: [
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
