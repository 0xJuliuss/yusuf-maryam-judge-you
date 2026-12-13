import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getVerdict } from '../src/verdicts.js'

test('the five verdicts use the agreed score ranges', () => {
  const ranges = [
    [0, 9, 'NPC MUSIC TASTE'],
    [10, 24, 'EAR BREAKER'],
    [25, 54, 'QUESTIONABLE'],
    [55, 89, 'ACCEPTABLE SPECIMEN'],
    [90, 100, 'HOLY!'],
  ]

  for (const [low, high, title] of ranges) {
    for (let scorePercent = low; scorePercent <= high; scorePercent++) {
      const result = { scorePercent, sharedTrackCount: 0, sharedArtistCount: 0 }
      assert.equal(getVerdict(result).title, title, `Verdict for ${scorePercent}%`)
    }
  }
})

test('a sizeable match can earn QUESTIONABLE at a low percentage', () => {
  assert.equal(getVerdict({ scorePercent: 16, sharedTrackCount: 30, sharedArtistCount: 36 }).title, 'QUESTIONABLE')
  assert.equal(getVerdict({ scorePercent: 16, sharedTrackCount: 20, sharedArtistCount: 20 }).title, 'QUESTIONABLE')
})

test('the overlap exception requires both counts', () => {
  assert.equal(getVerdict({ scorePercent: 16, sharedTrackCount: 19, sharedArtistCount: 36 }).title, 'EAR BREAKER')
  assert.equal(getVerdict({ scorePercent: 16, sharedTrackCount: 30, sharedArtistCount: 19 }).title, 'EAR BREAKER')
})

test('higher score-based verdicts take precedence over the overlap exception', () => {
  assert.equal(getVerdict({ scorePercent: 55, sharedTrackCount: 30, sharedArtistCount: 36 }).title, 'ACCEPTABLE SPECIMEN')
  assert.equal(getVerdict({ scorePercent: 90, sharedTrackCount: 30, sharedArtistCount: 36 }).title, 'HOLY!')
})
