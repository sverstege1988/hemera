import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-180.png'],
      manifest: {
        name: 'Hemera', short_name: 'Hemera', lang: 'nl', description: 'Dagrapport volgens de Hellenistische astrologie',
        start_url: './', scope: './', display: 'standalone', background_color: '#0E1838', theme_color: '#0E1838',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['reports/**'],
        // De ochtendlezing altijd vers ophalen; zonder verbinding de laatst bekende tonen.
        runtimeCaching: [{ urlPattern: /\/reports\/.*\.json$/, handler: 'NetworkFirst', options: { cacheName: 'lezingen', networkTimeoutSeconds: 4, expiration: { maxEntries: 14 } } }],
      },
    }),
  ],
  // Enkele tests rekenen een heel jaar door; op een trage bouwmachine duurt dat langer dan de standaard van vijf seconden.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60000 },
});
