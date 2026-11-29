import { toAudio } from '../lib/converter.js'
import { quotedOrMessage, mediaMime, mediaExtension, downloadMedia } from '../lib/media-tools.js'

const handler = async (m, { conn }) => {
  const source = quotedOrMessage(m)
  const mime = mediaMime(source)
  if (!/^(audio|video)\//.test(mime)) return m.reply('Rispondi a un audio o a un video con .tomp3')
  const media = await downloadMedia(source)
  if (!media) return m.reply('Non riesco a scaricare il media quotato.')
  let result
  try {
    result = await toAudio(media, mediaExtension(mime))
    await conn.sendMessage(m.chat, { audio: result.data, mimetype: 'audio/mpeg', ptt: false }, { quoted: m })
  } catch (error) {
    console.error('[tomp3]', error)
    return m.reply('Conversione audio fallita: formato non supportato o FFmpeg non disponibile.')
  } finally {
    await result?.delete?.().catch(() => {})
  }
}
handler.help = ['tomp3']
handler.tags = ['audio']
handler.command = /^(to(mp3|audio))$/i
export default handler
