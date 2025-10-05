export default {
    config: {
        name: "demote",
        description: "Rétrograder un utilisateur de l'administration",
        usage: ".demote <@utilisateur>",
        role: 2,
        category: "groupe"
    },
    onRun: async ({ sock, event, args, message, threadID, getUserData }) => {
        let mentionedJids =
            event.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const jid = mentionedJids[0] || event.key.participant;
        console.log(jid);
        if (!jid) {
            return message.reply("Veuillez mentionner l'utilisateur que vous voulez rétrograder !");
        }

        try {
            await sock.groupParticipantsUpdate(threadID, [jid], "demote");
            const userData = await getUserData(jid);
            console.log(userData)
            const username = userData && userData.name ? userData.name : jid.split("@")[0];
            await message.reply(
                `${username} a été rétrogradé de l'administration !`
            );
        } catch (error) {
            console.error(error);
            await message.reply("Échec de la rétrogradation de l'utilisateur !");
        }
    },
};
