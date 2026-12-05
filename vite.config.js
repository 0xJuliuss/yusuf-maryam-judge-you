import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { playlistComparison } from './server/playlistComparison.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['STRING_', 'REFERENCE_PLAYLIST_', 'OWNER_PLAYLIST_'])

  return {
    plugins: [
      react(),
      playlistComparison({
        apiKey: env.STRING_API_KEY,
        referenceLink: env.REFERENCE_PLAYLIST_URL,
        ownerPlaylistLinks: env.OWNER_PLAYLIST_URLS,
      }),
    ],
  }
})
