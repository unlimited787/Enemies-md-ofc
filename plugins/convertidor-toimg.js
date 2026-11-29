import { webp2png } from '../lib/webp2mp4.js'
import { mediaMime, downloadMedia } from '../lib/media-tools.js'

const handler = async (m, { conn }) => {
  const source = m.quoted
  if (!source || !/webp|sticker/i.test(mediaMime(source) + source.mtype)) return m.reply('Rispondi a uno sticker con .toimg')
  try {
    const media = await downloadMedia(source)
    const image = await webp2png(media)
    await conn.sendMessage(m.chat, { image, mimetype: 'image/png' }, { quoted: m })
  } catch (error) {
    console.error('[toimg]', error)
    return m.reply('Non riesco a convertire questo sticker in immagine.')
  }
}
handler.help = ['toimg']
handler.tags = ['sticker']
handler.command = /^(toimg|jpg|img)$/i
export default handler
