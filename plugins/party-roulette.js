const TASKS = [
  'scrivi una frase usando solo parole di cinque lettere',
  'manda lo sticker più drammatico che hai',
  'fai un complimento sincero a qualcuno del gruppo',
  'rispondi al prossimo messaggio con una GIF',
  'descrivi il tuo umore usando il titolo di un film',
  'scrivi una mini recensione del gruppo da una stella a cinque',
  'per un minuto niente vocali: solo testo'
]
const handler = async (m) => {
  const task = TASKS[Math.floor(Math.random() * TASKS.length)]
  await m.reply(`🎰 *ROULETTE TERRONIA*\n\nLa sorte ha deciso:\n*${task}*\n\nChi si tira indietro deve nominare il prossimo giocatore.`)
}
handler.help = ['roulette', 'ruota']
handler.tags = ['game']
handler.command = /^(roulette|ruota)$/i
handler.group = true
export default handler
