let handler = async (m, { participants }) => {
    try {
        if (!global.spamLink) {
            return m.reply('Handler attivo, ma global.spamLink non è definito!');
        }

        const admins = participants.filter(p => p.admin);

        return m.reply(
            `Handler attivo!\n` +
            `Testo global.spamLink: OK\n` +
            `Amministratori individuati: ${admins.length}`
        );

    } catch (e) {
        return m.reply('Errore: ' + e.message);
    }
};

handler.command = /^buongiorno$/i;
handler.group = true;

export default handler;
