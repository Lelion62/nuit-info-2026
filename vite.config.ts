import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // Développement en Docker sur Windows : les événements inotify ne traversent
  // pas toujours les montages de volumes — le polling garantit le hot-reload.
  // Sans effet sur le build de production.
  server: {
    watch: {
      usePolling: true,
    },
  },
})
