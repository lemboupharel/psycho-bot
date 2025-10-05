export default {
  config: {
    name: "kick",
    author: "lance",
    version: "1.0",
    aliase: ["remove"],
    description: "Expulser quelqu’un du groupe en répondant à son message.",
    role: 2,
    category: "groupe",
  },
  onRun: async function ({ sock, event, message }) {
    const groupId = event.key.remoteJid;
    const target = event.message?.extendedTextMessage?.contextInfo?.participant;

    if (!target) {
      return sock.sendMessage(
        groupId,
        { text: "⚠️ Veuillez répondre au message de l’utilisateur que vous souhaitez expulser." },
        { quoted: event }
      );
    }

    const metadata = await sock.groupMetadata(groupId);
    const participants = metadata.participants;

    const targetInfo = participants.find((p) => p.id === target);
    if (!targetInfo) {
      return sock.sendMessage(
        groupId,
        { text: "❌ Impossible de trouver l’utilisateur dans ce groupe." },
        { quoted: event }
      );
    }

    const isBotadmin = global.client.config.admins.includes(
      target.split("@")[0]
    );
    if (isBotadmin) {
      message.reply("le bot ne peut pas expulser un administrateur du bot");
      return;
    }

    const isTargetAdmin =
      targetInfo.admin === "admin" || targetInfo.admin === "superadmin";
    if (isTargetAdmin) {
      return sock.sendMessage(
        groupId,
        { text: "🚫 Impossible d’expulser un administrateur du groupe." },
        { quoted: event }
      );
    }

    if (target === sock.user.id) {
      return sock.sendMessage(
        groupId,
        { text: "❌ Je ne vais pas m’expulser moi-même." },
        { quoted: event }
      );
    }

    try {
      await sock.groupParticipantsUpdate(groupId, [target], "remove");

      const username = target.split("@")[0];
      await sock.sendMessage(
        groupId,
        {
          text: `✅ @${username} a été expulsé du groupe.`,
          mentions: [target],
        },
        { quoted: event }
      );
    } catch (err) {
      console.error("Erreur lors de l’expulsion :", err);
      await sock.sendMessage(
        groupId,
        { text: "❌ Échec de l’expulsion de l’utilisateur." },
        { quoted: event }
      );
    }
  },
};
