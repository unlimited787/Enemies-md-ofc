const LINES = [
  'ha il carisma di una notifica di aggiornamento',
  'potrebbe perdere una discussione anche con Google dalla sua parte',
  'è la prova che la sicurezza non richiede prove',
  'ha trasformato l’improvvisazione in una professione',
  'se fosse un’app avrebbe bisogno di un riavvio',
  'è arrivato con grandi progetti e poca batteria',
  'riesce a rendere complicata anche una risposta sì/no'
]
const handler = async (m) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply('Tagga la vittima consenziente o rispondi a un suo messaggio.')
  const line = LINES[Math.floor(Math.random() * LINES.length)]
  await m.reply(`🔥 *ROAST TERRONIA*\n\n@${target.split('@')[0]} ${line}.\n\n_È tutto per gioco: niente rancore._`, null, { mentions: [target] })
}
handler.help = ['roast @utente']
handler.tags = ['fun']
handler.command = /^roast$/i
export default handler
