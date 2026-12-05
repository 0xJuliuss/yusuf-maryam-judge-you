function normalizeName(name) {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

function indexPlaylist(playlist) {
  const tracks = new Map()
  const artists = new Map()

  for (const track of playlist) {
    const title = normalizeName(track.title)
    const trackArtists = new Map(
      track.artists.map((artist) => [normalizeName(artist), artist.trim()]),
    )
    trackArtists.delete('')

    if (!title || trackArtists.size === 0) {
      continue
    }

    const trackKey = JSON.stringify([title, [...trackArtists.keys()].sort()])
    tracks.set(trackKey, track)

    for (const [artistKey, name] of trackArtists) {
      artists.set(artistKey, name)
    }
  }

  return { tracks, artists }
}

function measureOverlap(playlistItems, referenceItems) {
  const shared = []
  for (const [key, item] of referenceItems) {
    if (playlistItems.has(key)) {
      shared.push(item)
    }
  }

  return { shared, visitorCount: playlistItems.size, referenceCount: referenceItems.size }
}

function weightedCoverage({ shared, visitorCount, referenceCount }, weight) {
  const visitor = BigInt(visitorCount)
  const reference = BigInt(referenceCount)

  // Average shared/visitor and shared/reference before applying the weight.
  return {
    numerator: weight * BigInt(shared.length) * (visitor + reference),
    denominator: 2n * visitor * reference,
  }
}

export function comparePlaylists(playlist, referencePlaylist) {
  const visitor = indexPlaylist(playlist)
  const reference = indexPlaylist(referencePlaylist)

  if (visitor.tracks.size === 0 || reference.tracks.size === 0) {
    return null
  }

  const tracks = measureOverlap(visitor.tracks, reference.tracks)
  const artists = measureOverlap(visitor.artists, reference.artists)

  const songCoverage = weightedCoverage(tracks, 70n)
  const artistCoverage = weightedCoverage(artists, 30n)
  const numerator = songCoverage.numerator * artistCoverage.denominator +
    artistCoverage.numerator * songCoverage.denominator
  const denominator = songCoverage.denominator * artistCoverage.denominator

  // Round once, and reserve a displayed 100% for an exact match.
  const roundedPercent = Number((numerator + denominator / 2n) / denominator)
  const scorePercent = numerator === 100n * denominator ? 100 : Math.min(99, roundedPercent)

  return {
    scorePercent,
    sharedTracks: tracks.shared,
    sharedArtists: artists.shared,
    visitorTrackCount: tracks.visitorCount,
    referenceTrackCount: tracks.referenceCount,
    visitorArtistCount: artists.visitorCount,
    referenceArtistCount: artists.referenceCount,
  }
}
