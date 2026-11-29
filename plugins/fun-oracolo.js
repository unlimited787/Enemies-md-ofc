const ANSWERS = [
  'Sì, ma non vantarti troppo.',
  'No. Il consiglio è lasciar perdere.',
  'Probabilmente sì: le stelle oggi sono confuse.',
  'Chiedilo di nuovo dopo aver dormito.',
  'Solo se offri una pizza al gruppo.',
  'Risposta rimandata per eccesso di dramma.',
  'Il destino dice sì, la logica dice no.',
  'Assolutamente. Ma nessuno si prenderà la responsabilità.'
]
const handler = async (m, { text }) => {
  if (!text?.trim()) return m.reply('Fai una domanda. Esempio: .oracolo domani pioverà?')
  const answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)]
  await m.reply(`🔮 *ORACOLO 𝐓𝐄𝐑𝐑𝐎𝐍𝐈𝐀*\n\nDomanda: ${text.trim()}\nRisposta: *${answer}*`)
}
handler.help = ['oracolo <domanda>']
handler.tags = ['fun']
handler.command = /^(oracolo|8ball)$/i
export default handler
