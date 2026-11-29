import fs from 'fs'

const FALLBACK_ART = 'https://lastfm.freetls.fastly.net/i/u/300x300/2a96cbd8b46e442fc41c2b86b821562f.png'
const imageBufferCache = new Map()
const decodedImageCache = new Map()
const CACHE_TTL = 15 * 60 * 1000
const MAX_CACHE_ITEMS = 24
let canvasApiPromise
let fontsLoaded = false

function trimCache(cache) {
  while (cache.size > MAX_CACHE_ITEMS) cache.delete(cache.keys().next().value)
}

async function canvasApi() {
  if (!canvasApiPromise) {
    canvasApiPromise = import('@napi-rs/canvas').then(mod => mod.default || mod)
  }
  return canvasApiPromise
}

async function loadFonts(GlobalFonts) {
  if (fontsLoaded) return
  fontsLoaded = true
  const prefix = process.env.PREFIX || ''
  const candidates = [
    '/system/fonts/RobotoStatic-Regular.ttf',
    '/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    `${prefix}/share/fonts/Carlito-Regular.ttf`,
    `${prefix}/share/fonts/DejaVuSans.ttf`,
    '/data/data/com.termux/files/usr/share/fonts/Carlito-Regular.ttf',
    '/data/data/com.termux/files/usr/share/fonts/DejaVuSans.ttf',
  ]
  const boldCandidates = [
    '/system/fonts/RobotoStatic-Bold.ttf',
    '/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    `${prefix}/share/fonts/Carlito-Bold.ttf`,
    `${prefix}/share/fonts/DejaVuSans-Bold.ttf`,
    '/data/data/com.termux/files/usr/share/fonts/Carlito-Bold.ttf',
    '/data/data/com.termux/files/usr/share/fonts/DejaVuSans-Bold.ttf',
  ]
  const regular = candidates.find(file => fs.existsSync(file))
  const bold = boldCandidates.find(file => fs.existsSync(file))
  try {
    if (regular) GlobalFonts.registerFromPath(regular, 'TerroniaUI')
    if (bold) GlobalFonts.registerFromPath(bold, 'TerroniaUIBold')
  } catch (error) {
    console.warn('[lastfm-card] Font NAPI non disponibile:', error.message)
  }
}

function safeText(value, fallback = '') {
  return String(value ?? fallback).replace(/[\u0000-\u001f]/g, '').trim() || fallback
}

function getAlbumArt(track) {
  for (const size of ['extralarge', 'large', 'medium', 'small']) {
    const found = (track?.image || []).find(item => item?.size === size && item?.['#text'])
    if (found?.['#text']) return found['#text']
  }
  return FALLBACK_ART
}

async function downloadImage(url) {
  const cached = imageBufferCache.get(url)
  if (cached && cached.expiresAt > Date.now()) return cached.buffer
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer = Buffer.from(await response.arrayBuffer())
    imageBufferCache.set(url, { buffer, expiresAt: Date.now() + CACHE_TTL })
    trimCache(imageBufferCache)
    return buffer
  } catch (error) {
    console.warn('[lastfm-card] Download immagine:', error.message)
    return null
  } finally {
    clearTimeout(timeout)
  }
}

async function decodeImage(buffer, cacheKey, loadImage) {
  const cached = decodedImageCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) return cached.image
  if (!buffer) return null
  const image = await loadImage(buffer)
  decodedImageCache.set(cacheKey, { image, expiresAt: Date.now() + CACHE_TTL })
  trimCache(decodedImageCache)
  return image
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.closePath()
}

function fillRounded(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color
  roundedRect(ctx, x, y, width, height, radius)
  ctx.fill()
}

function strokeRounded(ctx, x, y, width, height, radius, color, lineWidth = 1) {
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  roundedRect(ctx, x, y, width, height, radius)
  ctx.stroke()
}

function drawCover(ctx, image, x, y, size) {
  const sourceSize = Math.min(image.width, image.height)
  const sx = (image.width - sourceSize) / 2
  const sy = (image.height - sourceSize) / 2
  ctx.save()
  roundedRect(ctx, x, y, size, size, 22)
  ctx.clip()
  ctx.drawImage(image, sx, sy, sourceSize, sourceSize, x, y, size, size)
  ctx.restore()
}

function setFont(ctx, size, bold = false) {
  ctx.font = `${bold ? '700' : '400'} ${size}px ${bold ? 'TerroniaUIBold' : 'TerroniaUI'}`
}

function drawText(ctx, value, x, y, size, color, bold = false) {
  ctx.fillStyle = color
  setFont(ctx, size, bold)
  ctx.fillText(safeText(value), x, y)
}

function fitText(ctx, value, maxWidth, size, bold = false) {
  const source = safeText(value)
  setFont(ctx, size, bold)
  if (ctx.measureText(source).width <= maxWidth) return source
  let output = source
  while (output.length > 1 && ctx.measureText(`${output}…`).width > maxWidth) output = output.slice(0, -1)
  return `${output}…`
}

function wrapText(ctx, value, maxWidth, size, maxLines = 2) {
  const words = safeText(value).split(/\s+/)
  const lines = []
  let current = ''
  setFont(ctx, size, true)
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (!current || ctx.measureText(next).width <= maxWidth) current = next
    else { lines.push(current); current = word }
    if (lines.length === maxLines - 1) break
  }
  if (current) lines.push(current)
  if (lines.length === maxLines && words.join(' ') !== lines.join(' ')) lines[maxLines - 1] = fitText(ctx, `${lines[maxLines - 1]} ${words.slice(lines.length).join(' ')}`, maxWidth, size, true)
  return lines
}

export async function makeCard(track, username) {
  const { createCanvas, loadImage, GlobalFonts } = await canvasApi()
  await loadFonts(GlobalFonts)

  const albumUrl = getAlbumArt(track)
  let buffer = await downloadImage(albumUrl)
  if (!buffer && albumUrl !== FALLBACK_ART) buffer = await downloadImage(FALLBACK_ART)
  if (!buffer) throw new Error('Impossibile scaricare la copertina')

  let albumImage
  try {
    albumImage = await decodeImage(buffer, albumUrl, loadImage)
  } catch (error) {
    console.warn('[lastfm-card] Decodifica copertina fallita:', error.message)
    albumImage = await decodeImage(await downloadImage(FALLBACK_ART), FALLBACK_ART, loadImage)
  }
  if (!albumImage) throw new Error('Impossibile decodificare la copertina')

  const width = 800
  const height = 600
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')
  const song = safeText(track?.name, 'Brano sconosciuto')
  const artist = safeText(track?.artist?.['#text'], 'Artista sconosciuto')
  const album = safeText(track?.album?.['#text'], 'Album sconosciuto')
  const isPlaying = track?.['@attr']?.nowplaying === 'true'
  const neon = '#72f7cf'
  const purple = '#aa8cff'

  // Landscape 800x600: leggibile nelle anteprime WhatsApp e su iPhone.
  ctx.save()
  ctx.filter = 'blur(38px)'
  ctx.globalAlpha = 0.3
  ctx.drawImage(albumImage, -80, -70, 960, 680)
  ctx.restore()
  ctx.fillStyle = 'rgba(5, 11, 16, 0.9)'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#071117'
  ctx.fillRect(0, 0, 800, 600)
  ctx.fillStyle = neon
  ctx.fillRect(0, 0, 8, height)

  // Colonna artwork.
  ctx.fillStyle = '#0a171e'
  ctx.fillRect(0, 0, 350, height)
  ctx.fillStyle = neon
  ctx.fillRect(0, 0, 8, height)
  ctx.shadowColor = neon
  ctx.shadowBlur = 30
  strokeRounded(ctx, 35, 72, 280, 280, 22, neon, 2)
  ctx.shadowBlur = 0
  ctx.globalAlpha = 0.35
  strokeRounded(ctx, 25, 62, 300, 300, 28, neon, 2)
  ctx.globalAlpha = 1
  drawCover(ctx, albumImage, 45, 82, 260)
  strokeRounded(ctx, 45, 82, 260, 260, 20, 'rgba(255,255,255,.28)', 1)
  fillRounded(ctx, 45, 375, 142, 32, 16, 'rgba(114,247,207,.13)')
  ctx.fillStyle = neon; ctx.fillRect(61, 387, 9, 9)
  drawText(ctx, isPlaying ? 'IN PLAY' : 'RECENTE', 83, 398, 12, neon, true)
  drawText(ctx, `@${fitText(ctx, username, 260, 17, true)}`, 45, 458, 17, '#f5fbff', true)
  ctx.fillStyle = '#27404b'; ctx.fillRect(45, 474, 260, 2)
  drawText(ctx, isPlaying ? 'IN ASCOLTO' : 'ASCOLTO RECENTE', 45, 510, 11, '#90a9b2', true)
  ctx.fillStyle = purple; ctx.fillRect(45, 546, 90, 3)

  // Pannello informazioni orizzontale.
  fillRounded(ctx, 373, 29, 397, 542, 24, 'rgba(11, 24, 32, 0.92)')
  strokeRounded(ctx, 373, 29, 397, 542, 24, 'rgba(114,247,207,.24)', 1)
  strokeRounded(ctx, 385, 41, 373, 518, 18, 'rgba(170,140,255,.14)', 1)
  ctx.fillStyle = neon; ctx.fillRect(405, 58, 10, 10)
  drawText(ctx, isPlaying ? 'NOW PLAYING' : 'LAST PLAYED', 430, 69, 13, neon, true)
  drawText(ctx, 'MUSIC CARD', 665, 69, 10, '#7896a0', true)

  const titleLines = wrapText(ctx, song, 325, 38, 2)
  titleLines.forEach((line, index) => drawText(ctx, line, 405, 157 + index * 45, 38, '#f6fbff', true))
  const artistY = 185 + titleLines.length * 45
  drawText(ctx, fitText(ctx, artist, 325, 24, true), 405, artistY, 24, neon, true)
  drawText(ctx, fitText(ctx, album, 325, 15, false), 405, artistY + 29, 15, '#a4bac1', false)

  const barY = artistY + 55
  fillRounded(ctx, 405, barY, 325, 5, 2.5, '#223843')
  ctx.shadowColor = neon; ctx.shadowBlur = 13
  fillRounded(ctx, 405, barY, 112, 5, 2.5, neon)
  ctx.beginPath()
  ctx.fillStyle = neon
  ctx.arc(519, barY + 2.5, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  drawText(ctx, 'TRACK INFO', 405, 405, 11, '#7896a0', true)
  drawText(ctx, 'TITLE', 405, 445, 10, '#7896a0', true)
  drawText(ctx, fitText(ctx, song, 135, 14, true), 405, 468, 14, '#f5fbff', true)
  drawText(ctx, 'ARTIST', 570, 445, 10, '#7896a0', true)
  drawText(ctx, fitText(ctx, artist, 135, 14, true), 570, 468, 14, '#f5fbff', true)
  drawText(ctx, 'ALBUM', 405, 506, 10, '#7896a0', true)
  drawText(ctx, fitText(ctx, album, 325, 14, false), 405, 529, 14, '#f5fbff', false)
  fillRounded(ctx, 405, 550, 325, 4, 2, neon)
  fillRounded(ctx, 405, 550, 70, 4, 2, purple)

  return canvas.toBuffer('image/png')
}

export async function sendImage(conn, m, buffer, caption = '', buttons = []) {
  const base = { caption }
  if (buttons?.length) {
    base.buttons = buttons
    base.headerType = 4
  }
  // Buffer diretto: niente file temporanei o metadati aggiuntivi.
  await conn.sendMessage(m.chat, { image: buffer, ...base }, { quoted: m })
}
