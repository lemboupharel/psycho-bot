export default {
    config: {
        name: "profile",
        description:
            "Obtenir la photo de profil de vous-même, de l'utilisateur mentionné ou de l'utilisateur auquel vous répondez",
        usage: "profile [mention ou réponse]",
        aliase: ["pfp"],
        role: 1,
        category: "utilitaire"
    },

    async onRun({ sock, event }) {
        try {
            let userId;

            const contextInfo = event.message?.extendedTextMessage?.contextInfo;

            if (contextInfo?.mentionedJid?.length > 0) {
                userId = contextInfo.mentionedJid[0];
            } else if (contextInfo?.participant) {
                userId = contextInfo.participant;
            } else {
                userId = event.key.participant || event.key.remoteJid;
            }

            const ppUrl = await sock
                .profilePictureUrl(userId, "image")
                .catch(() => null);

            if (!ppUrl) {
                return await sock.sendMessage(event.key.remoteJid, {
                    text: "⚠️ Photo de profil introuvable ou l'utilisateur n'en possède pas."
                });
            }

            await sock.sendMessage(event.key.remoteJid, {
                image: { url: ppUrl },
                caption: `🖼️ Photo de profil de @${userId.split("@")[0]}`,
                contextInfo: { mentionedJid: [userId] }
            });
        } catch (err) {
            console.error("❌ Erreur dans la commande profile :", err);
            await sock.sendMessage(event.key.remoteJid, {
                text: "❌ Échec de la récupération de la photo de profil."
            });
        }
    }
};
