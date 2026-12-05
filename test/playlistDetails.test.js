import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPercent, getPlaylistDetails } from '../src/playlistDetails.js'

test('the song breakdown gives both lists equal weight regardless of list size', () => {
  const result = {
    sharedTrackCount: 140, visitorTrackCount: 700, referenceTrackCount: 140,
    sharedArtistCount: 36, visitorArtistCount: 60, referenceArtistCount: 45,
  }
  const { songs, artists, summary } = getPlaylistDetails(result)
  assert.equal(songs.yours, 20)
  assert.equal(songs.ours, 100)
  assert.equal(songs.average, 60)
  assert.equal(artists.average, 70)
  assert.match(summary, /more on artists/)

  const reversed = getPlaylistDetails({
    ...result, visitorTrackCount: 140, referenceTrackCount: 700,
  })
  assert.equal(reversed.songs.yours, 100)
  assert.equal(reversed.songs.ours, 20)
  assert.equal(reversed.songs.average, songs.average)
})

test('the summary describes song-heavy, tied, and zero overlap', () => {
  const result = {
    sharedTrackCount: 1, visitorTrackCount: 2, referenceTrackCount: 2,
    sharedArtistCount: 1, visitorArtistCount: 2, referenceArtistCount: 2,
  }
  assert.match(getPlaylistDetails(result).summary, /about equally/)
  assert.match(getPlaylistDetails({ ...result, sharedArtistCount: 0 }).summary, /more on songs/)
  assert.match(getPlaylistDetails({ ...result, sharedArtistCount: 0, sharedTrackCount: 0 }).summary, /no songs or artists/)
})

test('displayed percentages distinguish small and nearly complete matches', () => {
  assert.equal(formatPercent(0), '0%')
  assert.equal(formatPercent(0.001), '<0.1%')
  assert.equal(formatPercent(12.346), '12.3%')
  assert.equal(formatPercent(99.975), '>99.9%')
  assert.equal(formatPercent(100), '100%')
})
