import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export default {
  config: {
    name: "prefix",
    description: "Changer le préfixe des commandes",
    usage: ".prefix <nouveauPréfixe> [-g]",
    role: 0,
    category: "utilitaire"
  },
  onRun: async ({ event, args, message, threadID, dataCache, saveTable }) => {
    if (!args[0]) {
      return message.reply("Veuillez fournir un nouveau préfixe.");
    }

    const newPrefix = args[0];
    const isGlobal = args.includes("-g");
    let updated = false;

    if (isGlobal) {
      const sender = event.key.participant || event.key.remoteJid;
      if (
        !global.client.config.admins.includes(sender.split("@")[0])
      ) {
        return message.reply("Seuls les administrateurs du bot peuvent changer le préfixe global.");
      }
      global.client.config.PREFIX = newPrefix;
      updated = true;

      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const configPath = path.join(__dirname, "../../config.json");
      try {
        const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
        config.PREFIX = newPrefix;
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
      } catch (e) {
        return message.reply("Échec de la mise à jour de config.json.");
      }
    }

    let prefixEntry = dataCache.prefixesData.find(p => p.id === threadID);
    if (prefixEntry) {
      prefixEntry.prefix = newPrefix;
    } else {
      dataCache.prefixesData.push({ id: threadID, prefix: newPrefix });
    }
    await saveTable("prefixesData", dataCache.prefixesData);

    let replyMsg = `Le préfixe pour ce fil a été défini sur : ${newPrefix}`;
    if (isGlobal && updated) {
      replyMsg += `\nPréfixe global mis à jour sur : ${newPrefix}`;
    }
    await message.reply(replyMsg);
  },
};
