import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'JeevanLink 2.O',
        short_name: 'JeevanLink',
        description: 'Smart healthcare assistant and patient support system',
        theme_color: '#0f766e',
        background_color: '#eefaf7',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2,mjs}'], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024 }
    })
  ],
  build: { chunkSizeWarningLimit: 1200 }
});
