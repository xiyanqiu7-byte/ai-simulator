import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'dream-*.png',
        'covers/*.webp',
        'fonts/reader-titles.woff2',
      ],
      workbox: {
        runtimeCaching: [{
          // Only cache the hashed WenKai ranges this reader actually used.
          urlPattern: /\/assets\/lxgwwenkai-[^/]+\.woff2$/,
          handler: 'CacheFirst',
          options: { cacheName: 'reader-wenkai', expiration: { maxEntries: 96 } },
        }],
      },
      manifest: {
        name: '模拟器阅读器',
        short_name: '模拟器',
        description: 'AI 文字模拟器 · 电影夜景与纸本小说双主题阅读器',
        theme_color: '#101a29',
        background_color: '#101a29',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'dream-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'dream-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
  server: {
    host: true,
  },
});
