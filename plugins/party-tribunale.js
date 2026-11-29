const CASES = [
  'aver visualizzato e non risposto',
  'aver detto “arrivo” senza ancora essersi preparato',
  'aver mandato un vocale che poteva essere un “ok”',
  'aver cambiato argomento proprio quando diventava interessante',
  'aver promesso di non fare casino e averlo fatto subito'
]
const VERDICTS = ['assolto per insufficienza di prove', 'condannato a offrire una pizza', 'colpevole ma incredibilmente simpatico', 'rinviato a giudizio fino al prossimo messaggio']
const handler = async (m) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply('Porta qualcuno davanti al tribunale: taggalo o rispondi a un suo messaggio.')
  const allegation = CASES[Math.floor(Math.random() * CASES.length)]
  const verdict = VERDICTS[Math.floor(Math.random() * VERDICTS.length)]
  await m.reply(`⚖️ *TRIBUNALE TERRONIA*\n\nImputato: @${target.split('@')[0]}\nAccusa: ${allegation}\nVerdetto: *${verdict}*`, null, { mentions: [target] })
}
handler.help = ['tribunale @utente']
handler.tags = ['fun']
handler.command = /^tribunale$/i
handler.group = true
export default handler
