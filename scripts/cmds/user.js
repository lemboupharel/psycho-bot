export default {
    config: {
        name: "user",
        description: "Bannir ou débannir un utilisateur de l'utilisation du bot",
        usage: ".user <@user> ban|-b ou .user <@user> unban|-un",
        role: 1,
        category: "admin"
    },
    onRun: async ({ event, args, message, setuserBanned }) => {
        let mentionedJids =
            event.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const jid = mentionedJids[0];

        if (!jid) {
            return message.reply(
                "Veuillez mentionner l'utilisateur que vous souhaitez bannir ou débannir."
            );
        }

        const action = (args[1] || "").toLowerCase();
        if (action === "ban" || action === "-b") {
            await setuserBanned(jid, true);
            await message.reply(
                `@${jid.split("@")[0]} a été banni de l'utilisation du bot.`,
                {
                    mentions: [jid]
                }
            );
        } else if (action === "unban" || action === "-un") {
            await setuserBanned(jid, false);
            await message.reply(`@${jid.split("@")[0]} a été débanni.`, {
                mentions: [jid]
            });
        } else {
            await message.reply(
                "Utilisation : .user <@user> ban|-b ou .user <@user> unban|-un"
            );
        }
    }
};
