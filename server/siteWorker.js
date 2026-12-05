import { comparisonPath, createPlaylistComparison } from './playlistComparison.js'
import { assets } from 'virtual:site-assets'

let environment
let compare

function getComparison(env) {
  const { STRING_API_KEY: apiKey, REFERENCE_PLAYLIST_URL: referenceLink, OWNER_PLAYLIST_URLS: ownerPlaylistLinks } = env
  if (!environment || environment.apiKey !== apiKey || environment.referenceLink !== referenceLink ||
      environment.ownerPlaylistLinks !== ownerPlaylistLinks) {
    environment = { apiKey, referenceLink, ownerPlaylistLinks }
    // The hosted runtime isolates network operations by request. Share only completed track data.
    compare = createPlaylistComparison({ ...environment, sharePendingReference: false })
  }
  return compare
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === comparisonPath) {
      return getComparison(env)(request)
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
    }

    const key = pathname === '/' ? '/index.html' : pathname
    if (!Object.hasOwn(assets, key)) {
      return new Response('Page not found', { status: 404 })
    }

    const { type, base64 } = assets[key]
    const body = request.method === 'HEAD' ? null : Uint8Array.from(atob(base64), (byte) => byte.charCodeAt(0))
    return new Response(body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': key === '/index.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  },
}
