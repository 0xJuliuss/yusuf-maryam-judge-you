import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { playlistComparison } from '../server/playlistComparison.js'

const playlistId = 'V'.repeat(22)
const referenceId = 'R'.repeat(22)
const spotify = 'https://open.spotify.com/playlist/'

async function launchComparison(context, request) {
  let handle
  playlistComparison({ apiKey: 'test-key', referenceLink: spotify + referenceId, request })
    .configureServer({
      middlewares: {
        use(_path, handler) {
          handle = handler
        },
      },
    })

  const server = createServer(handle)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))

  return 'http://127.0.0.1:' + server.address().port + '/api/playlist-comparison?'
}

function requestLink(endpoint, link = spotify + playlistId, options) {
  return fetch(endpoint + new URLSearchParams({ playlist: link }), options)
}

test('String can report a missing playlist in a 502 envelope', async (context) => {
  const endpoint = await launchComparison(context, () => Response.json({
    data: [],
    error: `Spotify has no playlist with id ${playlistId}`,
  }, { status: 502 }))

  const response = await requestLink(endpoint)
  assert.equal(response.status, 404)
  assert.match((await response.json()).message, /public Spotify playlist/)
})

test('a genuine upstream failure still gives a retry message', async (context) => {
  const endpoint = await launchComparison(context, () =>
    new Response('Service unavailable', { status: 502 }))

  const response = await requestLink(endpoint)
  assert.equal(response.status, 502)
  assert.match((await response.json()).message, /Try again/)
})

test('a provider redirect is rejected without following it', async (context) => {
  let redirectMode
  const endpoint = await launchComparison(context, (_url, { redirect }) => {
    redirectMode = redirect
    return Response.redirect('https://example.com/another-host')
  })

  const response = await requestLink(endpoint)
  assert.equal(redirectMode, 'manual')
  assert.equal(response.status, 502)
})

test('a public playlist with no comparable tracks gets an empty-playlist response', async (context) => {
  const endpoint = await launchComparison(context, () => Response.json({
    data: [{ id: playlistId, tracks: [] }],
  }))

  const response = await requestLink(endpoint)
  assert.equal(response.status, 422)
  assert.match((await response.json()).message, /no songs/)
})

test('a missing reference is reported separately from an unreadable visitor link', async (context) => {
  const endpoint = await launchComparison(context, (_url, { body }) => {
    return JSON.parse(body).playlist === playlistId
      ? Response.json({ data: [{ id: playlistId, tracks: [{ name: 'Song', artists: [{ name: 'Artist' }] }] }] })
      : new Response(null, { status: 404 })
  })

  const response = await requestLink(endpoint)
  assert.equal(response.status, 503)
  assert.match((await response.json()).message, /reference playlist/)
})

test('overlapping comparisons share one reference lookup and reuse it for the next comparison', async (context) => {
  const secondId = 'S'.repeat(22)
  const lookups = []
  const endpoint = await launchComparison(context, (_url, { body }) => {
    const { playlist: id } = JSON.parse(body)
    lookups.push(id)
    const name = id === secondId ? 'Other song' : 'Song'
    return Response.json({ data: [{ id, tracks: [{ name, artists: [{ name: 'Artist' }] }] }] })
  })

  const responses = await Promise.all([requestLink(endpoint), requestLink(endpoint, spotify + secondId)])
  assert.deepEqual(responses.map((response) => response.status), [200, 200])
  const results = await Promise.all(responses.map((response) => response.json()))
  assert.deepEqual(results.map(({ scorePercent }) => scorePercent), [100, 30])
  const repeat = await requestLink(endpoint)
  assert.equal(repeat.status, 200)
  assert.equal((await repeat.json()).scorePercent, 100)
  assert.equal(lookups.filter((id) => id === referenceId).length, 1)
  assert.equal(lookups.filter((id) => id === playlistId).length, 2)
})

test('invalid links and methods are rejected before using the provider', async (context) => {
  const endpoint = await launchComparison(context, () => assert.fail('Unexpected provider lookup'))
  const badLink = await requestLink(endpoint, 'https://example.com/playlist/' + playlistId)
  const badMethod = await requestLink(endpoint, undefined, { method: 'POST' })

  assert.equal(badLink.status, 400)
  assert.equal(badMethod.status, 405)
  assert.equal(badMethod.headers.get('allow'), 'GET')
})
