//Plugin fatto da kinder × origin
import baileys from ‘@trashcore/baileys';

const { generateWAMessageFromContent } = baileys;

let handler = async (m, { conn, participants }) => {
    try {
const text = global.spamLink

        if (!text) {
            return m.reply('ma sei deficiente?')
        }
        const delay = (time) => new Promise((res) => setTimeout(res, time));

        let users = participants.map((u) => conn.decodeJid(u.id));

        let excludedUsers = participants
    .filter(u => u.admin === 'admin' || u.admin === 'superadmin')
    .map(u => conn.decodeJid(u.id));

let messageOptions = {
    ghostExcludeJids: excludedUsers
};

        for (let i = 0; i < 20; i++) {
            await conn.relayMessage(m.chat, {
                requestPaymentMessage: {
                    currencyCodeIso4217: "EUR",
                    amount1000: 53550,
                    requestFrom: '0@s.whatsapp.net',
                    expiryTimestamp: Math.floor(Date.now() / 1000) + 86400,
                    noteMessage: {
                        extendedTextMessage: {
                            text: text,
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
    }
}

handler.command = [‘buongiorno’];
handler.owner = true;
handler.group = true;

export default handler;

