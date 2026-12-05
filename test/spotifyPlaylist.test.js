import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSpotifyPlaylistId } from '../src/spotifyPlaylist.js'

const id = '37i9dQZF1DXcBWIGoYBM5M'
const playlist = `https://open.spotify.com/playlist/${id}`

test('direct Spotify playlist links keep the ID after removing sharing details', () => {
  for (const link of [
    playlist,
    `  ${playlist}?si=shared&pt=share-token  `,
    `${playlist}/#example`,
    `https://open.spotify.com/intl-de/playlist/${id}`,
    `https://open.spotify.com/intl-pt-br/playlist/${id}?si=shared`,
    `https://OPEN.SPOTIFY.COM/playlist/${id}`,
    `http://open.spotify.com/playlist/${id}`,
  ]) {
    assert.equal(getSpotifyPlaylistId(link), id, link)
  }
})

test('the form accepts full Spotify playlist links only', () => {
  for (const invalid of [
    '',
    '   ',
    'a playlist',
    id,
    `spotify:playlist:${id}`,
    'https://spotify.link/example',
    `https://open.spotify.com/track/${id}`,
    `https://open.spotify.com/album/${id}`,
    'https://open.spotify.com/playlist/short',
    `${playlist}extra`,
    `https://open.spotify.com.example/playlist/${id}`,
    `https://example.com/?link=${playlist}`,
    `https://user@open.spotify.com/playlist/${id}`,
    `https://open.spotify.com:8080/playlist/${id}`,
    `https:///open.spotify.com/playlist/${id}`,
  ]) {
    assert.equal(getSpotifyPlaylistId(invalid), null, invalid)
  }
})
