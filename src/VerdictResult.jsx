import { useEffect, useRef } from 'react'
import recordArtwork from './assets/vinyl-record.webp'
import { formatPercent, getPlaylistDetails } from './playlistDetails.js'
import StoryShare from './StoryShare.jsx'
import { getVerdict, ownerPlaylistVerdict } from './verdicts.js'
import './verdict.css'

function OverlapCard({ title, overlap }) {
  const { average, shared, visitorTotal, referenceTotal, yours, ours } = overlap

  return (
    <section className="overlap-card" aria-label={title + ' overlap'}>
      <div className="overlap-heading">
        <div>
          <h3>{title}</h3>
          <p>{shared} shared</p>
        </div>
        <p className="overlap-average">{formatPercent(average)}</p>
      </div>
      <div className="overlap-meter" aria-hidden="true">
        <div style={{ width: average + '%' }} />
      </div>
      <dl className="overlap-lists">
        <div>
          <dt>Your list</dt>
          <dd><strong>{formatPercent(yours)}</strong> <span>{shared} of {visitorTotal}</span></dd>
        </div>
        <div>
          <dt>Our list</dt>
          <dd><strong>{formatPercent(ours)}</strong> <span>{shared} of {referenceTotal}</span></dd>
        </div>
      </dl>
    </section>
  )
}

export default function VerdictResult({ result, onTryAgain }) {
  const title = useRef(null)
  const isOwnerPlaylist = result.kind === 'owner-playlist'
  const verdict = isOwnerPlaylist ? ownerPlaylistVerdict : getVerdict(result)
  const details = isOwnerPlaylist ? null : getPlaylistDetails(result)
  const { scorePercent } = result

  useEffect(() => {
    title.current?.focus()
  }, [])

  return (
    <section
      className="container playlist-verdict"
      aria-labelledby="verdict-title"
      style={{
        '--verdict-accent': verdict.accent,
        '--verdict-target': isOwnerPlaylist ? '100%' : scorePercent + '%',
      }}
    >
      <div className="verdict-intro">
        <h1 id="verdict-title" ref={title} tabIndex={-1}>{verdict.title}</h1>
        <figure className="verdict-note">
          <div className="verdict-note-heading" aria-hidden="true"><span>“</span></div>
          <blockquote className="verdict-note-copy">
            <p>{verdict.message}</p>
            {verdict.translation && (
              <p className="verdict-translation" lang="ar" dir="rtl">{verdict.translation}</p>
            )}
          </blockquote>
          <figcaption className="verdict-note-credit">
            <span className="verdict-note-signature">Yusuf &amp; Maryam</span>
            <span className="verdict-note-seal" aria-hidden="true">Y&amp;M</span>
          </figcaption>
        </figure>
      </div>

      <div className="verdict-dial">
        <img className="verdict-record" src={recordArtwork} alt="" width="960" height="960" />
        {isOwnerPlaylist ? (
          <p className="verdict-score" aria-hidden="true"><strong>Y&amp;M</strong></p>
        ) : (
          <p className="verdict-score">
            <strong>{scorePercent}%</strong>
            <span>Similarity</span>
          </p>
        )}
      </div>

      <div className="verdict-actions">
        <StoryShare verdict={verdict} scorePercent={scorePercent} details={details} />
        <button className="verdict-button" type="button" onClick={onTryAgain}>
          Judge another playlist
        </button>
      </div>

      {details && (
        <section className="verdict-details" aria-labelledby="overlap-title">
          <div>
            <h2 id="overlap-title">Where you match</h2>
            <p className="verdict-insight">{details.summary}</p>
          </div>
          <div>
            <div className="overlap-grid">
              <OverlapCard title="Songs" overlap={details.songs} />
              <OverlapCard title="Artists" overlap={details.artists} />
            </div>
            <p className="verdict-basis">
              Each section averages the overlap from both lists. Songs count for 70% of the score and artists count for 30%.
            </p>
            {scorePercent < verdict.minimumScore && (
              <p className="verdict-basis">Your shared songs and artists bumped up the verdict.</p>
            )}
          </div>
        </section>
      )}
    </section>
  )
}
