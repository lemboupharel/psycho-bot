import fs from "fs-extra";

export default {
  config: {
    name: "config",
    role: 1,
    category: "admin"
  },
  onRun: async ({ message, args }) => {
    if (!args[0]) return message.reply("argument invalide fourni");

    const config = global.client.config;
    const cmd = args[0].toLowerCase();
    const key = args[1]?.toLowerCase();
    const value = args[2];
    const value2 = args[3];

    try {
      switch (cmd) {
        case "get":
          if (key) {
            return message.reply(`${key}: ${config[key]}`);
          } else {
            message.reply("veuillez spécifier une clé");
          }
          break;
        case "set":
          if (key && value) {
            if (value === "1" || value.toLowerCase() === "true") {
              config[key] = true;
            } else if (value === "0" || value.toLowerCase() === "false") {
              config[key] = false;
            } else {
              if (value2 == "-u"){
                config[key.toUpperCase()] = value;
              } else {
                config[key] = value;
              }
            }
            fs.writeFileSync(
              new URL("./../../config.json", import.meta.url),
              JSON.stringify(config, null, 2),
              "utf8"
            );
            message.reply("fichier de configuration mis à jour avec succès");
          } else {
            message.reply("veuillez spécifier une clé et une valeur");
          }
          break;
        default:
          message.reply("argument non encore défini");
      }
    } catch (error) {
      message.reply("une erreur est survenue : " + error.message);
    }
  }
};
