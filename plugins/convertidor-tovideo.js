import { webp2mp4 } from '../lib/webp2mp4.js'
import { mediaMime, downloadMedia } from '../lib/media-tools.js'

const handler = async (m, { conn }) => {
  const source = m.quoted
  if (!source || !/webp|sticker/i.test(mediaMime(source) + source.mtype)) return m.reply('Rispondi a uno sticker con .tovideo')
  try {
    const media = await downloadMedia(source)
    const video = await webp2mp4(media)
    await conn.sendMessage(m.chat, { video, mimetype: 'video/mp4', caption: 'Ecco a te' }, { quoted: m })
  } catch (error) {
    console.error('[tovideo]', error)
    return m.reply('Non riesco a convertire questo sticker in video.')
  }
}
handler.help = ['tovideo']
handler.tags = ['sticker']
handler.command = /^(tovideo|tomp4|mp4)$/i
export default handler
