import { useEffect, useRef, useState } from 'react'
import { createStoryImage } from './storyCard.js'

export default function StoryShare({ verdict, scorePercent, details }) {
  const dialog = useRef(null)
  const currentPreview = useRef(null)
  const [story, setStory] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => () => {
    if (currentPreview.current?.url) {
      URL.revokeObjectURL(currentPreview.current.url)
    }
    currentPreview.current = null
  }, [])

  async function openStory() {
    const preview = {}
    currentPreview.current = preview
    setStory(null)
    setStatus('')
    dialog.current.showModal()

    try {
      const file = await createStoryImage({ verdict, scorePercent, details })
      if (currentPreview.current === preview) {
        preview.url = URL.createObjectURL(file)
        setStory({ file, url: preview.url })
      }
    } catch {
      if (currentPreview.current === preview) {
        setStatus('Could not make the story image. Close this window and try again.')
      }
    }
  }

  function clearStory() {
    if (currentPreview.current?.url) {
      URL.revokeObjectURL(currentPreview.current.url)
    }
    currentPreview.current = null
    setStory(null)
    setStatus('')
  }

  const shareData = story && { files: [story.file] }
  const canShare = shareData && navigator.share && navigator.canShare?.(shareData)

  async function shareImage() {
    setStatus('')
    try {
      await navigator.share(shareData)
    } catch (error) {
      if (error.name !== 'AbortError') {
        setStatus('Sharing could not open. You can still download the PNG.')
      }
    }
  }

  return (
    <>
      <button className="verdict-button verdict-button-primary" type="button" onClick={openStory}>
        Share story
      </button>
      <dialog className="story-dialog" ref={dialog} onClose={clearStory} aria-labelledby="story-title">
        <form className="story-heading" method="dialog">
          <h2 id="story-title">Your story card</h2>
          <button className="story-close" type="submit" aria-label="Close story preview">×</button>
        </form>
        {story ? (
          <img className="story-preview" src={story.url} alt={verdict.title + ' story card'} width="1080" height="1920" />
        ) : (
          <p className="story-placeholder" role="status">{status || 'Preparing your story image…'}</p>
        )}
        {story && (
          <>
            <div className="story-actions">
              {canShare && (
                <button className="verdict-button verdict-button-primary" type="button" onClick={shareImage}>
                  Share image
                </button>
              )}
              <a className={'verdict-button' + (canShare ? '' : ' verdict-button-primary')} href={story.url} download={story.file.name}>
                Download PNG
              </a>
            </div>
            {status && <p className="story-status" role="status">{status}</p>}
          </>
        )}
      </dialog>
    </>
  )
}
