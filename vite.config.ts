import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    VitePWA({
      // El usuario decide cuándo recargar, para no perder una partida a medio escribir.
      registerType: 'prompt',
      manifest: {
        name: 'PTCG Tracker',
        short_name: 'PTCG Tracker',
        description: 'Diario de partidas y calculadora de probabilidades para Pokémon TCG.',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        theme_color: '#1e3a5f',
        background_color: '#ffffff',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        navigateFallback: 'index.html',
        // Controla la página desde la primera visita, para guardar ya las miniaturas vistas.
        // Las versiones nuevas siguen esperando a que el usuario pulse "Actualizar".
        clientsClaim: true,
        runtimeCaching: [
          {
            // Solo las miniaturas vistas en un deck llevan `?deck`; las del buscador no se guardan.
            urlPattern: ({ url }) =>
              url.origin === 'https://assets.tcgdex.net' && url.search === '?deck',
            handler: 'CacheFirst',
            options: {
              cacheName: 'card-thumbnails',
              expiration: { maxEntries: 500 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
