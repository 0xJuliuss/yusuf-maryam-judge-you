const spotifyLink = /^https?:\/\/open\.spotify\.com\//i

// Spotify links can include a language segment such as /intl-de.
const playlistPath = /^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?playlist\/([A-Za-z0-9]{22})\/?$/

export function getSpotifyPlaylistId(input) {
  const link = input.trim()

  if (!spotifyLink.test(link)) {
    return null
  }

  const { pathname } = new URL(link)
  return pathname.match(playlistPath)?.[1] ?? null
}
