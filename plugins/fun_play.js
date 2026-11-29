import yts from 'yt-search'
import youtubedl from 'youtube-dl-exec'
import fs from 'fs'
import os from 'os'
import path from 'path'

global.playChoice = global.playChoice || {}

let handler = async (m, { conn, text }) => {
  if (!text) return m.reply('🎧 Scrivi il titolo della canzone!')

  try {
    const search = await yts(text)
    const video = search.videos?.[0]

    if (!video) return m.reply('❌ Nessun risultato trovato.')

    await m.reply(
      `🎵 *${video.title}*\n\n` +
      `di ${video.author?.name || 'Sconosciuto'}\n` +
      `⏱️ ${video.timestamp || '—'}\n\n`
    )

    const file = path.join(
      os.tmpdir(),
      `play_${Date.now()}.mp3`
    )

    try {
      await youtubedl(video.url, {
        noPlaylist: true,
        extractAudio: true,
        audioFormat: 'mp3',
        audioQuality: 0,
        output: file,
        noWarnings: true,
        noProgress: true,
        ...(process.env.YTDLP_COOKIES_FILE ? { cookies: process.env.YTDLP_COOKIES_FILE } : {}),
      }, {
        timeout: 120000,
        maxBuffer: 1024 * 1024 * 20,
      })

      if (!fs.existsSync(file)) {
        throw new Error('File audio non creato')
      }

      await conn.sendMessage(
        m.chat,
        {
          audio: fs.readFileSync(file),
          mimetype: 'audio/mpeg',
          fileName: `${video.title}.mp3`
        },
        { quoted: m }
      )

      try {
        fs.unlinkSync(file)
      } catch {}

    } catch (e) {
      console.error('[PLAY AUDIO]', e)

      if (fs.existsSync(file)) {
        try {
          fs.unlinkSync(file)
        } catch {}
      }

      const message = String(e?.stderr || e?.message || '')
      const blockedByYoutube = /sign in to confirm|not a bot|cookies-from-browser/i.test(message)
      return m.reply(blockedByYoutube
        ? '❌ YouTube sta chiedendo una verifica anti-bot. Prova un altro titolo oppure configura YTDLP_COOKIES_FILE sul server.'
        : '❌ Download non riuscito. Riprova tra poco o scegli un altro titolo.')
    }

  } catch (e) {
    console.error('[PLAY SEARCH]', e)
    return m.reply('❌ Errore durante la ricerca su YouTube.')
  }
}

handler.command = /^play$/i
handler.help = ['play']
handler.tags = ['fun']

export default handler
