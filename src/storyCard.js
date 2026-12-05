import recordArtwork from './assets/vinyl-record.webp'
import { formatPercent } from './playlistDetails.js'

const width = 1080
const height = 1920
const paper = '#e7dbc0'
const ink = '#241f15'
const displayFont = '"Barlow Condensed", sans-serif'
const textFont = 'system-ui, sans-serif'

function drawWrappedText(context, text, y, maxWidth, lineHeight, x = width / 2) {
  let line = ''

  for (const word of text.split(' ')) {
    const nextLine = line ? line + ' ' + word : word
    if (line && context.measureText(nextLine).width > maxWidth) {
      context.fillText(line, x, y)
      y += lineHeight
      line = word
    } else {
      line = nextLine
    }
  }

  context.fillText(line, x, y)
  return y + lineHeight
}

function drawRecord(context, image, accent, scorePercent) {
  const x = width / 2
  const y = 922
  const radius = 289
  const top = -Math.PI / 2

  context.save()
  context.beginPath()
  context.arc(x, y, radius, 0, 2 * Math.PI)
  context.clip()
  context.filter = 'grayscale(100%) brightness(78%)'
  context.drawImage(image, x - radius, y - radius, radius * 2, radius * 2)
  context.restore()

  context.lineWidth = 10
  context.strokeStyle = '#41433a'
  context.beginPath()
  context.arc(x, y, radius + 9, 0, 2 * Math.PI)
  context.stroke()

  if (scorePercent !== 0) {
    context.strokeStyle = accent
    context.lineCap = 'round'
    context.beginPath()
    context.arc(x, y, radius + 9, top, top + 2 * Math.PI * ((scorePercent ?? 100) / 100))
    context.stroke()
  }

  context.fillStyle = paper
  context.strokeStyle = ink
  context.lineWidth = 2
  context.beginPath()
  context.arc(x, y, 133, 0, 2 * Math.PI)
  context.fill()
  context.stroke()

  context.fillStyle = ink
  context.font = '800 110px ' + displayFont
  if (scorePercent === undefined) {
    context.fillText('Y&M', x, y + 38)
  } else {
    context.fillText(scorePercent + '%', x, y + 19)
    context.fillStyle = '#554b36'
    context.font = '600 26px ' + textFont
    context.fillText('SIMILARITY', x, y + 64)
  }
}

function drawVerdictNote(context, verdict, accent) {
  const x = 110
  const y = 1242
  const noteWidth = width - 2 * x
  const noteHeight = verdict.translation ? 270 : 211
  const left = x + 40
  const right = x + noteWidth - 40
  const bottom = y + noteHeight

  context.save()
  const paperTone = context.createLinearGradient(x, y, x + noteWidth, bottom)
  paperTone.addColorStop(0, '#f4ead3')
  paperTone.addColorStop(1, paper)
  context.fillStyle = paperTone
  context.fillRect(x, y, noteWidth, noteHeight)
  context.strokeStyle = '#b29a6b'
  context.lineWidth = 2
  context.strokeRect(x, y, noteWidth, noteHeight)

  context.textAlign = 'left'
  context.fillStyle = '#725128'
  context.font = 'bold 65px Georgia, serif'
  context.fillText('“', left, y + 62)
  context.fillRect(left + 51, y + 35, right - left - 51, 1)

  context.fillStyle = ink
  context.font = '32px Georgia, serif'
  const textWidth = right - left
  const nextLine = drawWrappedText(context, verdict.message, y + 78, textWidth, 34, left)

  if (verdict.translation) {
    context.strokeStyle = '#a68b59'
    context.setLineDash([5, 6])
    context.beginPath()
    context.moveTo(left, nextLine - 13)
    context.lineTo(right, nextLine - 13)
    context.stroke()
    context.setLineDash([])
    context.direction = 'rtl'
    context.textAlign = 'right'
    context.fillStyle = '#51432c'
    context.font = '500 31px ' + textFont
    drawWrappedText(context, verdict.translation, nextLine + 24, textWidth, 35, right)
    context.direction = 'ltr'
  }

  context.textAlign = 'left'
  context.fillStyle = ink
  context.fillRect(left, bottom - 33, 24, 2)
  context.font = 'italic 30px Georgia, serif'
  context.fillText('Yusuf & Maryam', left + 35, bottom - 24)

  const sealX = right - 25
  const sealY = bottom - 36
  context.strokeStyle = '#846635'
  for (const radius of [25, 21]) {
    context.beginPath()
    context.arc(sealX, sealY, radius, 0, Math.PI * 2)
    if (radius === 25) {
      context.fillStyle = accent
      context.globalAlpha = 0.32
      context.fill()
      context.globalAlpha = 1
    }
    context.stroke()
  }
  context.fillStyle = '#5d4521'
  context.font = '800 20px ' + displayFont
  context.textAlign = 'center'
  context.fillText('Y&M', sealX, sealY + 7)
  context.restore()
}

function drawShareStat(context, x, label, overlap, accent) {
  context.fillStyle = accent
  context.font = '800 66px ' + displayFont
  context.fillText(formatPercent(overlap.average), x, 1588)
  context.fillStyle = '#f1f2e9'
  context.font = '600 27px ' + textFont
  context.fillText(overlap.shared + ' shared ' + label, x, 1633)
}

export async function createStoryImage({ verdict, scorePercent, details }) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')

  const image = new Image()
  image.src = recordArtwork
  await Promise.all([image.decode(), document.fonts.load('800 100px ' + displayFont)])

  const accent = verdict.accent === 'var(--accent)'
    ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e9d789'
    : verdict.accent
  context.fillStyle = '#191812'
  context.fillRect(0, 0, width, height)

  // Subtle record grooves carry the vinyl motif beyond the artwork.
  context.strokeStyle = '#c4ae6b16'
  context.lineWidth = 1
  for (let radius = 375; radius <= 740; radius += 27) {
    context.beginPath()
    context.arc(540, 940, radius, 0, 2 * Math.PI)
    context.stroke()
  }

  context.strokeStyle = '#514a38'
  context.strokeRect(54, 174, 972, 1572)
  context.textAlign = 'center'
  context.fillStyle = '#f1f2e9'
  context.font = '800 36px ' + displayFont
  context.fillText('YUSUF & MARYAM JUDGE YOU', 540, 286)
  context.fillStyle = accent
  context.fillRect(504, 323, 72, 4)

  context.font = '800 132px ' + displayFont
  drawWrappedText(context, verdict.title, 489, 868, 116)

  drawRecord(context, image, accent, scorePercent)

  drawVerdictNote(context, verdict, accent)

  if (details) {
    context.strokeStyle = '#514a38'
    context.beginPath()
    context.moveTo(540, 1535)
    context.lineTo(540, 1640)
    context.stroke()
    drawShareStat(context, 335, 'songs', details.songs, accent)
    drawShareStat(context, 745, 'artists', details.artists, accent)
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) {
    throw new Error('Could not create a PNG.')
  }

  return new File([blob], 'yusuf-maryam-verdict.png', { type: 'image/png' })
}
