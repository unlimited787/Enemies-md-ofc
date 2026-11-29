const PRIZES = [
  'il titolo di CEO delle risposte sbagliate',
  'una pizza immaginaria pagata dal destino',
  'la medaglia d’oro per il miglior tempismo discutibile',
  'il diritto di scegliere il prossimo gioco',
  'un applauso ufficiale con standing ovation',
  'il premio Terronia per il messaggio più imprevedibile'
]
const handler = async (m, { participants }) => {
  const pool = (participants || []).filter(user => user?.id).map(user => user.id)
  const target = m.mentionedJid?.[0] || pool[Math.floor(Math.random() * pool.length)]
  if (!target) return m.reply('Non trovo partecipanti da premiare.')
  const prize = PRIZES[Math.floor(Math.random() * PRIZES.length)]
  await m.reply(`🏆 *PREMIO TERRONIA*\n\nIl premio va a @${target.split('@')[0]}:\n*${prize}*`, null, { mentions: [target] })
}
handler.help = ['premio', 'premia @utente']
handler.tags = ['fun']
handler.command = /^(premio|premia)$/i
handler.group = true
export default handler
