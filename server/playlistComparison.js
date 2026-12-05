import { comparePlaylists } from '../src/comparePlaylists.js'
import { getSpotifyPlaylistId } from '../src/spotifyPlaylist.js'

const playlistEndpoint = 'https://request.usestring.ai/v1/integrations/spotify/playlist'
export const comparisonPath = '/api/playlist-comparison'
const providerTimeoutMs = 30_000
const referenceCacheMs = 5 * 60_000

async function fetchTracks(playlistId, apiKey, request, signal) {
  const timeout = AbortSignal.timeout(providerTimeoutMs)
  const response = await request(playlistEndpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ playlist: playlistId, limit: 10000 }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    redirect: 'manual',
  })

  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    // String can wrap a missing playlist in its integration error response.
    if (response.status === 502) {
      const failure = await response.json().catch(() => null)
      if (failure?.error === `Spotify has no playlist with id ${playlistId}`) {
        return null
      }
    }
    throw new Error('The playlist provider could not complete the request.')
  }

  const { data } = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('The playlist provider returned an unexpected response.')
  }

  const playlist = data.find((item) => item?.id === playlistId)
  if (!Array.isArray(playlist?.tracks)) {
    return null
  }

  return playlist.tracks.flatMap((track) => {
    const title = typeof track?.name === 'string' ? track.name.trim() : ''
    const artists = Array.isArray(track?.artists)
      ? track.artists.map((artist) => artist?.name).filter((name) => typeof name === 'string' && name.trim())
      : []

    return title && artists.length > 0 ? [{ title, artists }] : []
  })
}

function json(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

export function createPlaylistComparison({
  apiKey,
  referenceLink,
  ownerPlaylistLinks = '',
  request = fetch,
  sharePendingReference = true,
}) {
  const referenceId = getSpotifyPlaylistId(referenceLink ?? '')
  const ownerPlaylistIds = new Set(
    [referenceLink ?? '', ...ownerPlaylistLinks.split(/[,\s]+/)]
      .map(getSpotifyPlaylistId)
      .filter(Boolean),
  )

  let cachedReference
  let pendingReference

  async function refreshReferenceTracks() {
    const tracks = await fetchTracks(referenceId, apiKey, request)
    if (tracks?.length) {
      cachedReference = { tracks, expiresAt: Date.now() + referenceCacheMs }
    }
    return tracks
  }

  async function getReferenceTracks() {
    if (cachedReference && Date.now() < cachedReference.expiresAt) {
      return cachedReference.tracks
    }
    if (!sharePendingReference) {
      return refreshReferenceTracks()
    }

    pendingReference ??= refreshReferenceTracks().finally(() => { pendingReference = undefined })
    return pendingReference
  }

  return async function handleComparison({ method, url, signal }) {
    if (method !== 'GET') {
      return json(405, { message: 'This request must use GET.' }, { Allow: 'GET' })
    }

    const target = url ?? ''
    const queryStart = target.indexOf('?')
    const searchParams = new URLSearchParams(queryStart < 0 ? '' : target.slice(queryStart + 1))
    const playlistId = getSpotifyPlaylistId(searchParams.get('playlist') ?? '')
    if (!playlistId) {
      return json(400, { message: 'Paste a full Spotify playlist link.' })
    }

    if (ownerPlaylistIds.has(playlistId)) {
      return json(200, { kind: 'owner-playlist' })
    }

    if (!apiKey || !referenceId) {
      return json(503, { message: 'Live playlist comparison is being set up.' })
    }

    try {
      const tracks = await fetchTracks(playlistId, apiKey, request, signal)
      if (signal?.aborted) {
        return new Response(null, { status: 499 })
      }
      if (tracks === null) {
        return json(404, { message: 'Could not read that playlist. Try a public Spotify playlist.' })
      }
      if (tracks.length === 0) {
        return json(422, { message: 'This playlist has no songs we can compare.' })
      }

      const reference = await getReferenceTracks()
      if (signal?.aborted) {
        return new Response(null, { status: 499 })
      }
      const result = comparePlaylists(tracks, reference ?? [])
      if (result === null) {
        return json(503, { message: 'The reference playlist is currently unavailable.' })
      }

      return json(200, {
        scorePercent: result.scorePercent,
        sharedTrackCount: result.sharedTracks.length,
        sharedArtistCount: result.sharedArtists.length,
        visitorTrackCount: result.visitorTrackCount,
        referenceTrackCount: result.referenceTrackCount,
        visitorArtistCount: result.visitorArtistCount,
        referenceArtistCount: result.referenceArtistCount,
      })
    } catch {
      return json(502, { message: 'Could not check the playlist right now. Try again in a moment.' })
    }
  }
}

export function playlistComparison(options) {
  const compare = createPlaylistComparison(options)

  function register(server) {
    server.middlewares.use(comparisonPath, async (incoming, response) => {
      const connection = new AbortController()
      response.once('close', () => connection.abort())
      const result = await compare({ method: incoming.method, url: incoming.url, signal: connection.signal })
      const body = await result.text()

      if (!connection.signal.aborted) {
        response.writeHead(result.status, Object.fromEntries(result.headers))
        response.end(body)
      }
    })
  }

  return {
    name: 'playlist-comparison',
    configureServer: register,
    configurePreviewServer: register,
  }
}
