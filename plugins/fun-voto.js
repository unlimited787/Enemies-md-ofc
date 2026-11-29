const handler = async (m, { text }) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply('Tagga qualcuno o rispondi a un messaggio. Esempio: .voto @utente')
  const score = Math.floor(Math.random() * 101)
  const verdict = score >= 85 ? '𝐋𝐄𝐆𝐆𝐄𝐍𝐃𝐀𝐑𝐈𝐎' : score >= 60 ? '𝐏𝐑𝐎𝐌𝐎𝐒𝐒𝐎' : score >= 35 ? '𝐃𝐀 𝐑𝐈𝐕𝐄𝐃𝐄𝐑𝐄' : '𝐃𝐀 𝐑𝐈𝐏𝐀𝐒𝐒𝐀𝐑𝐄'
  const name = `@${target.split('@')[0]}`
  await m.reply(`✦✧ 𝐕𝐎𝐓𝐎 𝐓𝐄𝐑𝐑𝐎𝐍𝐈𝐀 ✧✦\n\n${name}: *${score}/100*\n𝐕𝐄𝐑𝐃𝐄𝐓𝐓𝐎: ${verdict}`, null, { mentions: [target] })
}
handler.help = ['voto @utente']
handler.tags = ['fun']
handler.command = /^voto$/i
export default handler
