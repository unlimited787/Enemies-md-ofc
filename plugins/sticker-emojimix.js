import fetch from 'node-fetch'
import { sticker } from '../lib/sticker.js'

function codepoints(value) {
  return [...value].map(char => `u${char.codePointAt(0).toString(16)}`).join('-')
}

async function findMix(first, second) {
  const a = codepoints(first)
  const b = codepoints(second)
  const dates = ['20201001', '20201106', '20210106', '20210201']
  for (const date of dates) {
    const url = `https://www.gstatic.com/android/keyboard/emojikitchen/${date}/${a}/${a}_${b}.png`
    try {
      const response = await fetch(url, { timeout: 10000 })
      if (response.ok) return Buffer.from(await response.arrayBuffer())
    } catch {}
  }
  return null
}

const handler = async (m, { conn, text }) => {
  const parts = String(text || '').split(/[+|]/).map(value => value.trim()).filter(Boolean)
  if (parts.length < 2) return m.reply('Usa: .emojimix 😀+😂')
  const image = await findMix(parts[0], parts[1])
  if (!image) return m.reply('Questa combinazione Emoji Kitchen non è disponibile.')
  const result = await sticker(image, null, global.packname || 'Terronia Bot', global.author || 'Terronia Bot')
  await conn.sendMessage(m.chat, { sticker: result }, { quoted: m })
}

handler.help = ['emojimix 😀+😂']
handler.tags = ['fun', 'sticker']
handler.command = /^emojimix$/i
export default handler
