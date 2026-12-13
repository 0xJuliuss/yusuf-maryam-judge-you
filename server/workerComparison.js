import { comparisonPath, createPlaylistComparison } from './playlistComparison.js'

export { comparisonPath }

let environment
let compare

export function compareInWorker(request, env) {
  const { STRING_API_KEY: apiKey, REFERENCE_PLAYLIST_URL: referenceLink, OWNER_PLAYLIST_URLS: ownerPlaylistLinks } = env
  if (!environment || environment.apiKey !== apiKey || environment.referenceLink !== referenceLink ||
      environment.ownerPlaylistLinks !== ownerPlaylistLinks) {
    environment = { apiKey, referenceLink, ownerPlaylistLinks }
    // Workers isolate network operations by request. Share only completed track data.
    compare = createPlaylistComparison({ ...environment, sharePendingReference: false })
  }
  return compare(request)
}
