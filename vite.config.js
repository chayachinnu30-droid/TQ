import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Itinerary Execution App',
        short_name: 'Itinerary',
        theme_color: '#00FFC2',
        background_color: '#0D0D12',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/8204/8204554.png',
            sizes: '512x512',
            type: 'image/png',
          }
        ]
      }
    })
  ]
})
