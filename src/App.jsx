import { useRef, useState } from 'react'
import recordSleeve from './assets/record-sleeve.webp'
import { getSpotifyPlaylistId } from './spotifyPlaylist.js'
import VerdictResult from './VerdictResult.jsx'

function isMatchCount(shared, visitorCount, referenceCount) {
  return [shared, visitorCount, referenceCount].every(Number.isInteger) &&
    visitorCount > 0 && referenceCount > 0 &&
    shared >= 0 && shared <= Math.min(visitorCount, referenceCount)
}

export default function App() {
  const [submission, setSubmission] = useState(null)
  const pendingComparison = useRef(null)
  const playlistInput = useRef(null)
  const result = submission?.status === 'success' ? submission.result : null
  const hasLinkError = submission?.status === 'invalid-link'
  const isLoading = submission?.status === 'loading'

  function resetSubmission() {
    pendingComparison.current?.abort()
    pendingComparison.current = null
    setSubmission(null)
  }

  function tryAnotherPlaylist() {
    resetSubmission()
    requestAnimationFrame(() => playlistInput.current?.focus())
  }

  async function handleSubmit(event) {
    event.preventDefault()
    resetSubmission()

    const input = event.currentTarget.elements.namedItem('playlist-link')
    const playlistId = getSpotifyPlaylistId(input.value)
    if (!playlistId) {
      setSubmission({
        status: 'invalid-link',
        message: 'Paste a full Spotify playlist link from open.spotify.com.',
      })
      input.focus()
      return
    }

    const request = new AbortController()
    pendingComparison.current = request
    setSubmission({ status: 'loading', message: 'Checking the playlist…' })

    try {
      const playlist = `https://open.spotify.com/playlist/${playlistId}`
      const query = new URLSearchParams({ playlist })
      const response = await fetch(`/api/playlist-comparison?${query}`, { signal: request.signal })
      const result = await response.json()

      if (request.signal.aborted) {
        return
      }
      if (!response.ok) {
        setSubmission({ status: 'error', message: result.message })
        return
      }

      if (result.kind === 'owner-playlist') {
        setSubmission({ status: 'success', result })
        return
      }

      const {
        scorePercent, sharedTrackCount, sharedArtistCount,
        visitorTrackCount, referenceTrackCount, visitorArtistCount, referenceArtistCount,
      } = result
      if (
        !Number.isInteger(scorePercent) || scorePercent < 0 || scorePercent > 100 ||
        !isMatchCount(sharedTrackCount, visitorTrackCount, referenceTrackCount) ||
        !isMatchCount(sharedArtistCount, visitorArtistCount, referenceArtistCount)
      ) {
        throw new Error('Invalid comparison result.')
      }

      setSubmission({ status: 'success', result })
    } catch {
      if (!request.signal.aborted) {
        setSubmission({ status: 'error', message: 'Could not check the playlist right now. Try again in a moment.' })
      }
    } finally {
      if (pendingComparison.current === request) {
        pendingComparison.current = null
      }
    }
  }

  return (
    <>
      <header className="site-header" id="top">
        <div className="container header-content">
          <a className="brand" href="#top" onClick={result ? tryAnotherPlaylist : undefined}>
            <span className="brand-record" aria-hidden="true" />
            <span>Yusuf &amp; Maryam Judge You</span>
          </a>
          <nav aria-label="Main navigation">
            <a className="nav-link" href="#how-it-works">How it works</a>
          </nav>
        </div>
      </header>

      <main>
        {result ? (
          <VerdictResult result={result} onTryAgain={tryAnotherPlaylist} />
        ) : (
          <section className="container hero" aria-labelledby="hero-title">
            <div className="hero-content">
              <h1 id="hero-title">
                <span className="hero-owners">Yusuf &amp; Maryam</span>
                <span className="hero-verdict">Judge You</span>
              </h1>
              <p className="tagline">Your playlist. Our judgment. No mercy.</p>

              <form className="playlist-form" onSubmit={handleSubmit}>
                <label htmlFor="playlist-link">Spotify playlist link</label>
                <div className="form-controls">
                  <input
                    id="playlist-link"
                    ref={playlistInput}
                    name="playlist-link"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="https://open.spotify.com/playlist/..."
                    required
                    aria-invalid={hasLinkError || undefined}
                    aria-describedby={hasLinkError ? 'playlist-feedback' : 'playlist-hint'}
                    onChange={resetSubmission}
                  />
                  <button type="submit" disabled={isLoading}>
                    Judge my playlist
                  </button>
                </div>
                <p id="playlist-hint" className="form-hint">Public Spotify playlists. No sign-in needed.</p>
                <p
                  id="playlist-feedback"
                  className="form-feedback"
                  role="status"
                  data-loading={isLoading || undefined}
                  data-error={hasLinkError || submission?.status === 'error' || undefined}
                >
                  {submission?.message}
                </p>
              </form>
            </div>

            <div className="hero-artwork" aria-hidden="true">
              <img src={recordSleeve} alt="" width="1100" height="970" fetchPriority="high" />
            </div>
          </section>
        )}

        <section className="how-it-works" id="how-it-works" aria-labelledby="how-title">
          <div className="container how-content">
            <h2 id="how-title">How it works</h2>
            <div>
              <h3>The match</h3>
              <p>We check how much of your playlist matches ours and how much of ours matches yours.</p>
            </div>
            <div>
              <h3>The verdict</h3>
              <p>See your verdict, get a breakdown of your matches, and share it as a story image.</p>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
