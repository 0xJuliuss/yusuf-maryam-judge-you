export function formatPercent(percent) {
  if (percent > 0 && percent < 0.05) {
    return '<0.1%'
  }
  if (percent < 100 && percent >= 99.95) {
    return '>99.9%'
  }
  return Number(percent.toFixed(1)) + '%'
}

function getOverlap(shared, visitorTotal, referenceTotal) {
  const yours = 100 * shared / visitorTotal
  const ours = 100 * shared / referenceTotal

  return { shared, visitorTotal, referenceTotal, yours, ours, average: (yours + ours) / 2 }
}

export function getPlaylistDetails(result) {
  const songs = getOverlap(result.sharedTrackCount, result.visitorTrackCount, result.referenceTrackCount)
  const artists = getOverlap(result.sharedArtistCount, result.visitorArtistCount, result.referenceArtistCount)
  let summary = 'Your playlists overlap about equally on songs and artists.'

  if (songs.shared === 0 && artists.shared === 0) {
    summary = 'These two playlists have no songs or artists in common.'
  } else if (formatPercent(songs.average) !== formatPercent(artists.average)) {
    summary = songs.average > artists.average
      ? 'Your playlists overlap more on songs than on artists.'
      : 'Your playlists overlap more on artists than on songs.'
  }

  return { songs, artists, summary }
}
