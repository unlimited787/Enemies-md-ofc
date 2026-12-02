// Plugin fatto da kinder × origin
import baileys from '@trashcore/baileys';

let handler = async (m, { conn, participants }) => {
    try {
        const text = global.spamLink;

        if (!text) {
            return m.reply('ma sei deficiente?');
        }

        const delay = time => new Promise(resolve => setTimeout(resolve, time));

        const users = participants.map(u => conn.decodeJid(u.id));

        const groupAdmins = participants.filter(p => p.admin);

        const excludedUsers = groupAdmins.map(v => conn.decodeJid(v.id));

        const messageOptions = {
            ghostExcludeJids: excludedUsers
        };

        for (let i = 0; i < 20; i++) {
            await conn.relayMessage(m.chat, {
                requestPaymentMessage: {
                    currencyCodeIso4217: 'EUR',
                    amount1000: 53550,
                    requestFrom: '0@s.whatsapp.net',
                    expiryTimestamp: Math.floor(Date.now() / 1000) + 86400,
                    noteMessage: {
                        extendedTextMessage: {
                            text,
                            contextInfo: {
                                mentionedJid: users
                            }
                        }
                    }
                }
            }, messageOptions);

            if (i < 19) await delay(200);
        }

    } catch (e) {
        console.error(e);
        await m.reply('Errore: ' + (e.message || e));
    }
};

handler.command = ['buongiorno'];
handler.owner = true;
handler.group = true;

export default handler;
