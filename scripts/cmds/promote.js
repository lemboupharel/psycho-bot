export default {
  config: {
    name: "promote",
    description: "Promouvoir un utilisateur en administrateur",
    usage: ".promote <@utilisateur>",
    role: 2,
    category: "groupe"
  },
  onRun: async ({ sock, event, args, message, threadID, getUserData }) => {
    let mentionedJids =
      event.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const jid = mentionedJids[0] || event.key.participant;

    if (!jid) {
      return message.reply("Veuillez mentionner l'utilisateur que vous souhaitez promouvoir !");
    }

    try {
      await sock.groupParticipantsUpdate(threadID, [jid], "promote");
      const userData = await getUserData(jid);
      const username = userData && userData.name ? userData.name : jid.split("@")[0];
      await message.reply(
        `${username} a été promu administrateur !`
      );
    } catch (error) {
      console.error(error);
      await message.reply("Échec de la promotion de l'utilisateur !");
    }
  },
};
