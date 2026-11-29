import gtts from 'node-gtts'
import { mkdir, readFile, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const LANGS = new Set(['it', 'en', 'es', 'fr', 'de', 'pt', 'ru', 'ar', 'ja', 'ko', 'hi', 'nl', 'pl', 'tr'])

function createTts(text, lang) {
  return new Promise((resolve, reject) => {
    const engine = gtts(lang)
    const file = join(process.cwd(), 'temp', `tts-${randomUUID()}.mp3`)
    mkdir(join(process.cwd(), 'temp'), { recursive: true })
      .then(() => engine.save(file, text, error => error ? reject(error) : resolve(file)))
      .catch(reject)
  })
}

const handler = async (m, { conn, args }) => {
  let lang = 'it'
  let text = args.join(' ').trim()
  if (args[0] && LANGS.has(args[0].toLowerCase())) {
    lang = args.shift().toLowerCase()
    text = args.join(' ').trim()
  }
  if (!text && m.quoted?.text) text = m.quoted.text.trim()
  if (!text) return m.reply('Usa: .gtts [lingua] testo oppure rispondi a un messaggio.')
  if (text.length > 500) return m.reply('Il testo è troppo lungo: massimo 500 caratteri.')

  let file
  try {
    file = await createTts(text, lang)
    const audio = await readFile(file)
    await conn.sendMessage(m.chat, { audio, mimetype: 'audio/mpeg', ptt: true }, { quoted: m })
  } catch (error) {
    console.error('[gtts]', error)
    return m.reply('GTTS non è riuscito a generare l’audio. Controlla lingua e testo.')
  } finally {
    if (file) await unlink(file).catch(() => {})
  }
}

handler.help = ['gtts [it|en|es] testo']
handler.tags = ['tools', 'audio']
handler.command = /^g?tts$/i
export default handler
