import moment from "moment-timezone";
export default {
    config: {
        name: "info",
        aliases: ["info", "owner", "botinfo"],
        author: "lance",
        countDown: 5,
        role: 0,
        category: "utilitaire"
    },

    onRun: async function ({ message, client, event }) {
        const botName = "psycho-bot";
        const version = "1.0.0";
        const authorName = "Pharel | Psycho";
        const authorFB = "non défini";
        const authorInsta = "non défini";
        const authorEmail = "lemboupharel@proton.me";
        const authorGithub = "https://github.com/lemboupharel";
        const status = "Assistant IA avancé";

        const startTime = Date.now();

        try {
            const now = moment().tz("Africa/Lusaka");
            const date = now.format("MMMM Do YYYY");
            const time = now.format("h:mm:ss A");
            const uptime = process.uptime();
            const ping = Date.now() - startTime;

            const replyMessage = `
╔════ ≪ °❈° ≫ ════╗
     INFO DU BOT & DU PROPRIÉTAIRE
╚════ ≪ °❈° ≫ ════╝

┏━━━━━━━━━━━━━━━┓
┣ Nom du bot : ${botName}
┣ Version : ${version}
┣ Préfixe : ${global.client.config.PREFIX}
┣ Auteurs : ${authorName}
┣ Facebook : ${authorFB}
┣ Instagram : ${authorInsta}
┣ Email : ${authorEmail}
┣ GitHub : ${authorGithub}
┣ Statut : ${status}
┗━━━━━━━━━━━━━━━┛

┏━━━━━━━━━━━━━━━┓
┣ Date : ${date}
┣ Heure : ${time}
┣ Temps d’activité : ${formatUptime(uptime)}
┣ Ping : ${ping}ms
┗━━━━━━━━━━━━━━━┛

© 2025 ${authorName} | Tous droits réservés.
`;

            message.reply(replyMessage);
        } catch (error) {
            console.error("Erreur dans la commande info :", error);
            message.reply(
                `Une erreur s'est produite lors de la récupération des informations. Veuillez réessayer plus tard.`
            );
        }
    }
};

function formatUptime(uptime) {
    const seconds = Math.floor(uptime % 60);
    const minutes = Math.floor((uptime / 60) % 60);
    const hours = Math.floor((uptime / (60 * 60)) % 24);
    const days = Math.floor(uptime / (60 * 60 * 24));

    const uptimeString = [];
    if (days > 0) uptimeString.push(`${days}j`);
    if (hours > 0) uptimeString.push(`${hours}h`);
    if (minutes > 0) uptimeString.push(`${minutes}m`);
    if (seconds > 0) uptimeString.push(`${seconds}s`);

    return uptimeString.join(" ");
}
