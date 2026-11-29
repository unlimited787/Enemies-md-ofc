const CHALLENGES = [
  'manda il prossimo messaggio usando solo tre parole',
  'rispondi con una GIF o uno sticker che ti rappresenta',
  'scrivi una frase seria usando una parola totalmente casuale',
  'fai un complimento sincero a una persona del gruppo',
  'per i prossimi due messaggi non usare emoji',
  'racconta la tua opinione più impopolare sul cibo',
  'manda una nota vocale di massimo cinque secondi'
]
const handler = async (m) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply('Tagga la persona da sfidare o rispondi a un suo messaggio.')
  const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]
  await m.reply(`⚔️ *SFIDA 𝐓𝐄𝐑𝐑𝐎𝐍𝐈𝐀*\n\n@${target.split('@')[0]}, la tua prova è:\n*${challenge}*`, null, { mentions: [target] })
}
handler.help = ['sfida @utente']
handler.tags = ['fun']
handler.command = /^sfida$/i
export default handler
