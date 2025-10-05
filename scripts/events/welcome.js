export default {
  config: {
    name: "welcome"
  },
  onEvent: async ({ event, sock, update }) => {
    const groupId = event.key.remoteJid;
    const metadata = await sock.groupMetadata(groupId);
    const botBase = sock.user.id.split(":")[0];
    const botNumberS = `${botBase}@s.whatsapp.net`;
    const botNumberLid = `${botBase}@lid`;

    for (const participant of update.participants) {
      if (
        update.action === "add" &&
        (participant === botNumberS || participant === botNumberLid)
      ) {
        const text = `Merci de m'avoir ajouté à *${metadata.subject}* !\n` +
                     `Utilisez /help pour voir toutes les commandes disponibles.`;

        await sock.sendMessage(groupId, { text });
        const admins = global.client.config.admis;
        if(Array.isArray(admins)){
          for(const admin of admins){
            sock.sendMessage(String(`${admin}@s.whatsapp.net`), { text: "Le bot a été ajouté à un nouveau groupe" })
          }
        }
        continue; 
      }

      const username = participant.split("@")[0];
      const pp = await sock.profilePictureUrl(participant, "image").catch(() => "https://i.ibb.co/FzYpDmt/default.png");
      const memberCount = metadata.participants.length;

      if (update.action === "add") {
        const text =
          `👋 Bienvenue @${username} dans *${metadata.subject}* ! 🎉\n` +
          `Vous êtes le *${memberCount}ème* membre de ce groupe.\n` +
          `N'hésitez pas à vous présenter !`;

        await sock.sendMessage(groupId, {
          image: { url: pp },
          caption: text,
          mentions: [participant],
        });
      }

      if (update.action === "remove") {
        const text = `😢 @${username} a quitté *${metadata.subject}*. Au revoir !`;

        await sock.sendMessage(groupId, {
          image: { url: pp },
          caption: text,
          mentions: [participant],
        });
      }
    }
  }
}
