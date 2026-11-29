let handler = async (m, { text, conn, isOwner, isROwner }) => {
  const botNumber = conn.user?.id?.split(':')[0]?.replace(/[^0-9]/g, '')
  const senderNumber = m.sender?.split('@')[0]?.replace(/[^0-9]/g, '')
  const isBot = senderNumber === botNumber

  if (!isROwner && !isOwner && !isBot) return

  let number
  if (m.quoted) {
    number = m.quoted.sender?.split('@')[0]?.replace(/[^0-9]/g, '')
  } else if (text) {
    number = text.replace(/[^0-9]/g, '')
  }

  if (!number) return m.reply('Scrivi un numero senza + o rispondi a un messaggio')

  if (!global.db?.data) await global.loadDatabase?.()
  if (!Array.isArray(global.db.data.owners)) global.db.data.owners = []

  const alreadyInOwner = global.owner.some(([current]) => current === number)
  if (!alreadyInOwner) global.owner.push([number, 'Co-Owner', true])

  const alreadyPersisted = global.db.data.owners.some(value => {
    const raw = Array.isArray(value) ? value[0] : value
    return String(raw || '').replace(/\D/g, '') === number
  })
  if (!alreadyPersisted) global.db.data.owners.push(number)

  if (global.persistDatabase) await global.persistDatabase()
  else {
    global.markDbDirty?.()
    await global.db.write?.()
  }

  return m.reply(alreadyInOwner ? `${number} è già owner.` : `${number} aggiunto come owner.`)
}

handler.command = /^setowner$/i

export default handler
