const PROMPTS = [
  'ha più probabilità di arrivare in ritardo',
  'sopravviverebbe meglio a un’apocalisse zombie',
  'potrebbe diventare famoso per caso',
  'risponderebbe per ultimo nel gruppo',
  'organizzerebbe una vacanza senza organizzare nulla',
  'direbbe “non ho fame” e poi mangerebbe tutto'
]
const handler = async (m, { participants }) => {
  const pool = (participants || []).filter(user => user?.id && !user.admin).map(user => user.id)
  const candidates = m.mentionedJid?.length ? m.mentionedJid : pool
  if (!candidates.length) return m.reply('Non riesco a trovare partecipanti da votare.')
  const target = candidates[Math.floor(Math.random() * candidates.length)]
  const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]
  await m.reply(`🎲 *CHI È?*\n\nLa risposta del gruppo è: @${target.split('@')[0]}\nPerché probabilmente ${prompt}.`, null, { mentions: [target] })
}
handler.help = ['chiè', 'chi']
handler.tags = ['fun']
handler.command = /^(chi|chiè|chie)$/i
handler.group = true
export default handler
