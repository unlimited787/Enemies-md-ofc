const STATS = ['tempismo', 'faccia tosta', 'fortuna', 'capacità di improvvisare', 'resistenza al gruppo']
const handler = async (m) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender
  if (!target) return m.reply('Tagga lo sfidante o rispondi a un suo messaggio.')
  const me = Math.floor(Math.random() * 101)
  const them = Math.floor(Math.random() * 101)
  const stat = STATS[Math.floor(Math.random() * STATS.length)]
  const winner = me >= them ? m.sender : target
  await m.reply(`⚔️ *DUELLO TERRONIA*\n\n⚡ Categoria: ${stat}\n@${m.sender.split('@')[0]}: ${me}/100\n@${target.split('@')[0]}: ${them}/100\n\n🏆 Vince @${winner.split('@')[0]}!`, null, { mentions: [m.sender, target, winner] })
}
handler.help = ['duello @utente']
handler.tags = ['game']
handler.command = /^duello$/i
handler.group = true
export default handler
