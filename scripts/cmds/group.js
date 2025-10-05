export default {
  config: {
    name: "group",
    author: "JARiF",
    version: "1.0",
    aliase: ["thread"],
    role: 2,
    description: "Ouvre le groupe afin que tout le monde puisse envoyer des messages",
    category: "group",
  },

  async onRun({ sock, event, message, args }) {
    const groupId = event.key.remoteJid;

    try {
      switch (args[0].toLowerCase()) {
        case "open":
        case "-o":
          await sock.groupSettingUpdate(groupId, "not_announcement");
          await sock.sendMessage(groupId, {
            text: "✅ Le groupe a été ouvert. Tout le monde peut maintenant envoyer des messages.",
          });
          break;
        case "close":
        case "-c":
          await sock.groupSettingUpdate(groupId, "announcement");
          await message.reply(
            "✅ Le groupe a été fermé. Seuls les administrateurs peuvent maintenant envoyer des messages."
          );
          break;
        default:
          message.reply(
            "❌ Action inconnue. Si vous souhaitez que celle que vous avez utilisée soit incluse, veuillez contacter le développeur du bot."
          );
          break;
      }
    } catch (err) {
      console.error("Échec de l'ouverture du groupe :", err);
      await sock.sendMessage(groupId, {
        text: "❌ Impossible d’ouvrir le groupe. Veuillez réessayer plus tard.",
      });
    }
  },
};
