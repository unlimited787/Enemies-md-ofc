let handler = async (m) => {
    await m.reply('BUONGIORNO: HANDLER CARICATO CORRETTAMENTE!');
};

handler.command = ['buongiorno'];

export default handler;
