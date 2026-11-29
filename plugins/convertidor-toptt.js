import { toPTT } from '../lib/converter.js'
import { quotedOrMessage, mediaMime, mediaExtension, downloadMedia } from '../lib/media-tools.js'

const handler = async (m, { conn }) => {
  const source = quotedOrMessage(m)
  const mime = mediaMime(source)
  if (!/^(audio|video)\//.test(mime)) return m.reply('Rispondi a un audio o a un video con .tovn')
  const media = await downloadMedia(source)
  if (!media) return m.reply('Non riesco a scaricare il media quotato.')
  let result
  try {
    result = await toPTT(media, mediaExtension(mime))
    await conn.sendMessage(m.chat, { audio: result.data, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m })
  } catch (error) {
    console.error('[tovn]', error)
    return m.reply('Conversione in vocale fallita: formato non supportato o FFmpeg non disponibile.')
  } finally {
    await result?.delete?.().catch(() => {})
  }
}
handler.help = ['tovn']
handler.tags = ['audio']
handler.command = /^to(vn|ptt)$/i
export default handler
