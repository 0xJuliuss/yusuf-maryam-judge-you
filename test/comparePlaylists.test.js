import assert from 'node:assert/strict'
import { test } from 'node:test'
import { comparePlaylists } from '../src/comparePlaylists.js'

function makeTracks(group, count) {
  return Array.from({ length: count }, (_, index) => ({
    title: `${group} song ${index}`,
    artists: [`${group} artist ${index}`],
  }))
}

test('a subset gets the same partial score in either direction', () => {
  const reference = makeTracks('reference', 140)
  const longer = [...reference, ...makeTracks('other', 560)]
  const shorter = reference.slice(0, 12)

  assert.equal(comparePlaylists(longer, reference).scorePercent, 60)
  assert.equal(comparePlaylists(reference, longer).scorePercent, 60)
  assert.equal(comparePlaylists(shorter, reference).scorePercent, 54)
  assert.equal(comparePlaylists(reference, shorter).scorePercent, 54)
})

test('a partial match reflects both totals and ignores duplicate songs', () => {
  const reference = makeTracks('reference', 140)
  const longer = [...reference.slice(0, 35), ...makeTracks('other', 665)]
  const result = comparePlaylists(longer, reference)

  assert.equal(result.scorePercent, 15)
  assert.equal(result.sharedTracks.length, 35)
  assert.equal(result.visitorTrackCount, 700)
  assert.equal(result.referenceTrackCount, 140)
  assert.equal(comparePlaylists(reference, longer).scorePercent, 15)
  assert.equal(comparePlaylists([...longer, ...makeTracks('extra', 700)], reference).scorePercent, 14)
  assert.equal(comparePlaylists([...longer, longer[0]], reference).scorePercent, 15)
})

test('song and artist coverage each use the two relevant counts', () => {
  const track = (title, artist) => ({ title, artists: [artist] })
  const result = comparePlaylists(
    [track('Shared', 'X'), track('Other 1', 'X'), track('Other 2', 'W'), track('Other 3', 'Y')],
    [track('Shared', 'X'), track('Reference 1', 'Y'), track('Reference 2', 'Y')],
  )

  assert.equal(result.scorePercent, 45)
  assert.equal(result.sharedTracks.length, 1)
  assert.equal(result.sharedArtists.length, 2)
  assert.equal(result.visitorTrackCount, 4)
  assert.equal(result.referenceTrackCount, 3)
  assert.equal(result.visitorArtistCount, 3)
  assert.equal(result.referenceArtistCount, 2)
})

test('only an exact match displays 100%, even at the rounding boundary', () => {
  const reference = makeTracks('reference', 1000)
  const nearMatch = [...reference, ...makeTracks('other', 1)]

  assert.equal(comparePlaylists([...reference].reverse(), reference).scorePercent, 100)
  assert.equal(comparePlaylists(reference, nearMatch).scorePercent, 99)
  assert.equal(comparePlaylists(nearMatch, reference).scorePercent, 99)
})

test('an unrounded half point rounds up at the end', () => {
  const reference = makeTracks('reference', 8)
  const visitor = [...reference.slice(0, 3), ...makeTracks('other', 5)]

  assert.equal(comparePlaylists(visitor, reference).scorePercent, 38)
})

test('scores are symmetric across combinations of list sizes and shared songs', () => {
  for (let leftSize = 1; leftSize <= 16; leftSize++) {
    for (let rightSize = 1; rightSize <= 16; rightSize++) {
      for (let matches = 0; matches <= Math.min(leftSize, rightSize); matches++) {
        const common = makeTracks('shared', matches)
        const left = [...common, ...makeTracks('left only', leftSize - matches)]
        const right = [...common, ...makeTracks('right only', rightSize - matches)]
        const expected = Math.round((50 * matches * (leftSize + rightSize)) / (leftSize * rightSize))
        const caseName = `${matches} matches between lists of ${leftSize} and ${rightSize}`

        assert.equal(comparePlaylists(left, right).scorePercent, expected, caseName)
        assert.equal(comparePlaylists(right, left).scorePercent, expected, caseName)
      }
    }
  }
})

test('an empty playlist has no score', () => {
  const playlist = makeTracks('nonempty', 1)

  assert.equal(comparePlaylists([], playlist), null)
  assert.equal(comparePlaylists(playlist, []), null)
})
