import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export default {
    config: {
        name: "admins",
        description: "Ajouter, supprimer ou lister les administrateurs du bot",
        usage: ".admins add <@user>\n.admins remove <@user>\n.admins list",
        role: 1,
        category: "admin"
    },
    onRun: async ({ event, args, message, getUserData }) => {
        const subcmd = (args[0] || "").toLowerCase();
        let mentionedJids =
            event.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        const sender = event.key.participant || event.key.remoteJid;

        if (!global.client.config.admins) global.client.config.admins = [];

        const saveConfig = () => {
            const __filename = fileURLToPath(import.meta.url);
            const __dirname = path.dirname(__filename);
            const configPath = path.join(__dirname, "../../config.json");
            try {
                const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
                config.admins = global.client.config.admins;
                fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
            } catch (e) {
                message.reply("Échec de la mise à jour de config.json.");
            }
        };

        if (subcmd === "add") {
            const jid = mentionedJids[0];
            if (!jid) return message.reply("Mentionnez un utilisateur à ajouter comme administrateur.");
            if (global.client.config.admins.includes(jid.split("@")[0])) 
                return message.reply("Cet utilisateur est déjà administrateur.");
            global.client.config.admins.push(jid.split("@")[0]);
            saveConfig();
            await message.reply("Utilisateur ajouté en tant qu'administrateur du bot.");
        } else if (subcmd === "remove") {
            const jid = mentionedJids[0];
            if (!jid) return message.reply("Mentionnez un utilisateur à supprimer des administrateurs.");
            if (!global.client.config.admins.includes(jid.split("@")[0]))
                return message.reply("Cet utilisateur n'est pas administrateur.");
            global.client.config.admins = global.client.config.admins.filter(a => a !== jid.split("@")[0]);
            saveConfig();
            await message.reply("Utilisateur retiré des administrateurs du bot.");
        } else if (subcmd === "list") {
            if (global.client.config.admins.length === 0)
                return message.reply("Aucun administrateur du bot n'a été défini.");
            let adminList = [];
            for (const jid of global.client.config.admins) {
                const userData = await getUserData(jid);
                const name = userData && userData.name ? userData.name : jid.split("@")[0];
                adminList.push(`• ${name}`);
            }
            await message.reply(
                `Administrateurs du bot:\n${adminList.join("\n")}`
            );
        } else {
            await message.reply(
                "Utilisation:\n.admins add <@user>\n.admins remove <@user>\n.admins list"
            );
        }
    },
};
