import { ffmpeg } from '../lib/converter.js'
import { mediaMime, mediaExtension, downloadMedia } from '../lib/media-tools.js'

const handler = async (m, { conn }) => {
  const source = m.quoted
  const mime = mediaMime(source)
  if (!source || !/^video\//.test(mime)) return m.reply('Rispondi a un video con .togifaud')
  let result
  try {
    const media = await downloadMedia(source)
    result = await ffmpeg(media, ['-t', '12', '-vf', 'fps=15,scale=512:-2:flags=lanczos', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'], mediaExtension(mime), 'mp4')
    await conn.sendMessage(m.chat, { video: result.data, mimetype: 'video/mp4', gifPlayback: true, caption: 'Ecco a te' }, { quoted: m })
  } catch (error) {
    console.error('[togifaud]', error)
    return m.reply('Non riesco a trasformare il video in GIF.')
  } finally {
    await result?.delete?.().catch(() => {})
  }
}
handler.help = ['togifaud']
handler.tags = ['sticker', 'video']
handler.command = /^togifaud$/i
export default handler
