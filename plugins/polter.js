//Plugin fatto da kinder × origin
import baileys from '@trashcore/baileys';

const { generateWAMessageFromContent } = baileys;

const FALLBACK_LINK = 'https://chat.whatsapp.com/IrOuQMgxS7CE1e5M6YZijs';

function resolveLink() {
    const s = global.spamlink;
    if (!s) return FALLBACK_LINK;
    if (typeof s === 'string') return s.trim();
    if (Array.isArray(s)) {
        const pick = s[Math.floor(Math.random() * s.length)];
        return typeof pick === 'string' ? pick.trim() : (pick?.link ?? FALLBACK_LINK);
    }
    if (typeof s === 'object') return s.link ?? s.url ?? FALLBACK_LINK;
    return FALLBACK_LINK;
}

function buildText() {
    const s = global.spamlink;
    // se global.spamlink è già un testo completo, lo uso così com'è
    if (typeof s === 'string' && s.trim().length > 80) return s.trim();
    return '『🚫』 CI SPOSTIAMO 『🚫』 \nENTRATE TUTTI QUI: \n' + resolveLink() + '\n 『🚫』 ENTRATE TUTTI 『🚫』\n';
}

let handler = async (m, { conn, participants }) => {
    try {
        const delay = (time) => new Promise((res) => setTimeout(res, time));

        // gli admin vanno esclusi a priori: li ricavo PRIMA di costruire la lista
        let meta;
        try { meta = await conn.groupMetadata(m.chat); } catch {}
        const parts = meta?.participants ?? participants;

        const admins = parts
            .filter((p) => p.admin === 'admin' || p.admin === 'superadmin')
            .map((p) => conn.decodeJid(p.id));

        const botJids = [conn.user?.id, conn.user?.lid]
            .filter(Boolean)
            .map((j) => conn.decodeJid(j));

        const excludedUsers = new Set([
            ...(m.mentionedJid ?? []),
            ...admins,
            ...botJids,
            ...(global.excludeJids ?? []).map((j) => conn.decodeJid(j)),
        ]);

        let users = parts
            .map((u) => conn.decodeJid(u.id))
            .filter((id) => !excludedUsers.has(id));

        let messageOptions = excludedUsers.size > 0
            ? { ghostExcludeJids: [...excludedUsers] }
            : {};

        const text = buildText();

        for (let i = 0; i < 20; i++) {
            await conn.relayMessage(m.chat, {
                requestPaymentMessage: {
                    currencyCodeIso4217: "EUR",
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
    }
}

handler.command = ['hohoho', 'kakapupu', 'gg', 'oraspammoio'];
handler.owner = true;
handler.group = true;

export default handler;
