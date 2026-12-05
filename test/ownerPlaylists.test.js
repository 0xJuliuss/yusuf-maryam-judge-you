import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { playlistComparison } from '../server/playlistComparison.js'

test('owner playlists receive their own verdict before a track lookup', async (context) => {
  const referenceId = 'R'.repeat(22)
  const ownerId = 'O'.repeat(22)
  const visitorId = 'V'.repeat(22)
  const spotify = 'https://open.spotify.com/playlist/'
  const providerLookups = []
  const request = async (_url, options) => {
    const { playlist: id } = JSON.parse(options.body)
    providerLookups.push(id)

    return Response.json({
      data: [{ id, tracks: [{ name: 'Shared song', artists: [{ name: 'Shared artist' }] }] }],
    })
  }

  const plugin = playlistComparison({
    apiKey: 'test-key',
    referenceLink: spotify + referenceId,
    ownerPlaylistLinks: 'https://open.spotify.com/intl-de/playlist/' + ownerId + '?si=shared',
    request,
  })
  let handleComparison
  plugin.configureServer({
    middlewares: {
      use(_path, handler) {
        handleComparison = handler
      },
    },
  })

  const server = createServer(handleComparison)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))

  async function compare(link) {
    const query = new URLSearchParams({ playlist: link })
    const base = 'http://127.0.0.1:' + server.address().port
    const response = await fetch(base + '/api/playlist-comparison?' + query)
    assert.equal(response.status, 200)
    return response.json()
  }

  assert.deepEqual(await compare(spotify + ownerId + '?si=another'), { kind: 'owner-playlist' })
  assert.deepEqual(await compare(spotify + referenceId + '/'), { kind: 'owner-playlist' })
  assert.deepEqual(providerLookups, [])

  const scored = await compare(spotify + visitorId)
  assert.equal(scored.scorePercent, 100)
  assert.equal(scored.sharedTrackCount, 1)
  assert.equal(scored.sharedArtistCount, 1)
  assert.deepEqual(providerLookups, [visitorId, referenceId])
})
