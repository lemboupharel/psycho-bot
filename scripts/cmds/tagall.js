export default {
    config: {
        name: "tagall",
        category: "groupe"
    },
    async onRun({ sock, message, event, args, senderID, font }) {
        if (!args.join(" "))
            return message.reply(
                "Veuillez fournir un message à partager avec tout le monde"
            );
        const groupId = event.key.remoteJid;
        if (!groupId.endsWith("@g.us")) {
            return await sock.sendMessage(groupId, {
                text: "🚫 Cette commande ne peut être utilisée que dans les discussions de groupe."
            });
        }
        const metadata = await sock.groupMetadata(groupId);
        const participants = metadata.participants;
        const isAdmin = participants.find(p => p.id === senderID)?.admin;
        if (!isAdmin) {
            return await sock.sendMessage(groupId, {
                text: "🚫 Seuls les administrateurs du groupe peuvent utiliser cette commande."
            });
        }

        const mentions = participants.map(p => p.id);
        const m = "🔈 Mention de tout le monde :";
        const mentionText =
            `${m}\n\n` +
            mentions.map(u => `@${u.split("@")[0]}`).join(" ");

        const msg = await sock.sendMessage(groupId, {
            text: mentionText,
            mentions
        });
        setTimeout(() => {
            message.edit(
                `${font.bold("🔗 utilitaire tagall")}\n${args.join(" ")}`,
                msg
            );
        }, 3000);
    }
};
