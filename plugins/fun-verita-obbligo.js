const TRUTH = [
  'Qual è l’ultima cosa che hai cercato online?',
  'Quale cibo difenderesti anche contro tutto il gruppo?',
  'Qual è la tua abitudine più strana ma innocua?',
  'Quale canzone conosci a memoria e non ammetteresti mai?',
  'Qual è la figuraccia più divertente che ti è capitata?'
]
const DARE = [
  'manda uno sticker scelto dal gruppo',
  'scrivi una frase senza usare la lettera A',
  'manda una foto del tuo paesaggio attuale, senza dati personali',
  'fai un complimento alla persona che ha scritto prima di te',
  'usa solo GIF per i prossimi tre messaggi'
]
const handler = async (m, { command }) => {
  const list = command === 'verita' ? TRUTH : DARE
  const value = list[Math.floor(Math.random() * list.length)]
  await m.reply(`${command === 'verita' ? '🎭 𝐕𝐄𝐑𝐈𝐓𝐀̀' : '🎯 𝐎𝐁𝐁𝐋𝐈𝐆𝐎'}\n\n${value}`)
}
handler.help = ['verita', 'obbligo']
handler.tags = ['game']
handler.command = /^(verita|obbligo)$/i
export default handler
