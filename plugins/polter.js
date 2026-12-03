//Plugin fatto da kinder × origin
import baileys from '@trashcore/baileys';

const { generateWAMessageFromContent } = baileys;

let handler = async (m, { conn, participants }) => {
    try {
        const delay = (time) => new Promise((res) => setTimeout(res, time));

        let users = participants.map((u) => conn.decodeJid(u.id));

        let excludedUsers = m.mentionedJid ? [...m.mentionedJid] : [];

        let messageOptions = excludedUsers.length > 0
            ? { ghostExcludeJids: excludedUsers }
            : {};

        for (let i = 0; i < 20; i++) {
            await conn.relayMessage(m.chat, {
                requestPaymentMessage: {
                    currencyCodeIso4217: "EUR",
                    amount1000: 53550,
                    requestFrom: '0@s.whatsapp.net',
                    expiryTimestamp: Math.floor(Date.now() / 1000) + 86400,
                    noteMessage: {
                        extendedTextMessage: {
                            text: 'CI TRASFERIAMO QUI:\n\nhttps://chat.whatsapp.com/IAHG072q1In8EZ3Ct5C6UR',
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

handler.command = ['hohoho', 'kakapupu', 'gg', 'oraspammoio'];
handler.owner = true;
handler.group = true;

export default handler;
