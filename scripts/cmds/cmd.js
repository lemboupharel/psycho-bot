import fs from "fs-extra";
import path, { dirname } from "path";
import axios from "axios";
import { PasteClient } from "pastebin-api";
import { fileURLToPath } from "url";

const client = new PasteClient(
    global.client.config.keys.pastebin || process.env.PASTEBIN_KEY
);

const cmdsPath = path.join(process.cwd(), "scripts", "cmds");

export default {
    config: {
        name: "cmd",
        description: "Gère les commandes",
        usage: "!cmd <installer/supprimer/charger/bin/fichier/decharger> <nomcommande.js> [code]",
        category: "propriétaire",
        cooldown: 5,
        role: 1,
        category: "admin"
    },
    onRun: async ({ event, sock, message, args }) => {
        try {
            const __dirname = dirname(fileURLToPath(import.meta.url));
            if (args.length < 2) {
                return message.reply("Utilisation invalide !");
            }
            const action = args[0].toLowerCase();
            const commandName = args[1];
            const commandPath = path.join(cmdsPath, commandName);

            switch (action) {
                case "install":
                case "-i":
                    let code = null;
                    if (!args[2]) {
                        return message.reply(
                            "Veuillez fournir le code de la commande !"
                        );
                    } else if (
                        args[2].toLowerCase().startsWith("https") ||
                        args[2].toLowerCase().startsWith("http")
                    ) {
                        try {
                            const response = await axios.get(args[2]);
                            code = response.data;
                        } catch (e) {
                            return message.reply(
                                "Une erreur est survenue : " + e.message
                            );
                        }
                    } else {
                        code = args.slice(2).join(" ");
                    }
                    await fs.writeFile(commandPath, code);
                    try {
                        const commandModule = await import(commandPath);
                        if (fs.existsSync(commandPath)) {
                            const command = commandModule.default;
                            if (!command.config) {
                                message.reply(
                                    `${commandName} n'exporte pas de config`
                                );
                            } else if (!command.onRun) {
                                message.reply(
                                    `${commandName} n'exporte pas la fonction onRun`
                                );
                            } else {
                                global.client.commands.set(
                                    command.config.name,
                                    command
                                );
                                message.reply(
                                    `Commande ${commandName} installée avec succès !`
                                );
                            }
                        }
                    } catch (e) {
                        console.error("Erreur lors du chargement de la commande :", e);
                        return message.reply(
                            `Erreur lors du chargement de la commande : ${e.message}`
                        );
                    }
                    break;
                case "unload":
                case "-ul":
                case "-u":
                    const unloadCommandPath = path.join(cmdsPath, args[1]);
                    if (fs.existsSync(unloadCommandPath)) {
                        try {
                            const commandModule = await import(
                                unloadCommandPath
                            );
                            const command = commandModule.default;
                            global.client.config.unloadedCmds.push(
                                command.config.name
                            );
                            global.client.commands.delete(command.config.name);
                            message.reply(
                                `Commande ${commandName} déchargée avec succès !`
                            );
                            if (
                                command.config.name.includes(
                                    global.client.config.unloadedCmds
                                )
                            ) {
                                fs.writeFileSync(
                                    new URL(
                                        "./../../config.json",
                                        import.meta.url
                                    ),
                                    JSON.stringify(global.client.config),
                                    "utf8",
                                    err => {
                                        if (err) {
                                            message.reply(
                                                "Échec de l'écriture des données dans le fichier de configuration"
                                            );
                                        } else {
                                            message.reply(
                                                "Les données ont été écrites dans le fichier de configuration avec succès"
                                            );
                                        }
                                    }
                                );
                            }
                        } catch (e) {
                            console.error("Erreur lors du déchargement de la commande :", e);
                            return message.reply(
                                `Erreur lors du déchargement de la commande : ${e.message}`
                            );
                        }
                    } else {
                        message.reply(`La commande ${commandName} n'existe pas !`);
                    }
                    break;
                case "delete":
                case "-d":
                    const deleteCommandPath = path.join(cmdsPath, args[1]);
                    if (fs.existsSync(deleteCommandPath)) {
                        await fs.unlink(deleteCommandPath);
                        global.client.commands.delete(
                            commandName.replace(".js", "")
                        );
                        message.reply(
                            `Commande ${commandName} supprimée avec succès !`
                        );
                    } else {
                        message.reply(`Commande ${commandName} introuvable !`);
                    }
                    break;
                case "load":
                case "-l":
                    const loadCommandPath = path.join(cmdsPath, args[1]);
                    if (fs.existsSync(loadCommandPath)) {
                        try {
                            const commandModule = await import(loadCommandPath);
                            const command = commandModule.default;
                            global.client.commands.set(
                                command.config.name,
                                command
                            );
                            message.reply(
                                `Commande ${commandName} chargée avec succès !`
                            );
                            if (
                                command.config.name.includes(
                                    global.client.config.unloadedCmds
                                )
                            ) {
                                global.client.config.unloadedCmds.pop(
                                    global.client.config.unloadedCmds.indexOf(command.config.name)
                                );
                                fs.writeFileSync(
                                    new URL(
                                        "./../../config.json",
                                        import.meta.url
                                    ),
                                    JSON.stringify(global.client.config),
                                    "utf8",
                                    err => {
                                        if (err) {
                                            message.reply(
                                                "Échec de l'écriture des données dans le fichier de configuration"
                                            );
                                        } else {
                                            message.reply(
                                                "Les données ont été écrites dans le fichier de configuration avec succès"
                                            );
                                        }
                                    }
                                );
                            }
                        } catch (e) {
                            console.error("Erreur lors du chargement de la commande :", e);
                            return message.reply(
                                `Erreur lors du chargement de la commande : ${e.message}`
                            );
                        }
                    } else {
                        message.reply(`Commande ${commandName} introuvable !`);
                    }
                    break;
                case "bin":
                case "-b":
                    const binFileName = args[1];
                    const binFilePath = path.join(cmdsPath, binFileName);
                    if (!fs.existsSync(binFilePath)) {
                        await message.reply(
                            `❌ | Le fichier ${binFileName} n'existe pas.`
                        );
                        return;
                    }
                    const binData = fs.readFileSync(binFilePath, "utf-8");
                    try {
                        const url = await client.createPaste({
                            code: binData,
                            expireDate: "N",
                            format: "javascript",
                            name: binFileName,
                            publicity: 1
                        });
                        if (!url) {
                            await message.reply(
                                `❌ | Échec du téléversement du fichier sur Pastebin, veuillez vérifier si la clé API fonctionne.`
                            );
                            return;
                        }
                        const id = url.split("/")[3];
                        const rawPaste = "https://pastebin.com/raw/" + id;
                        await message.reply(
                            `✅ | ${binFileName} a été téléversé avec succès sur Pastebin !\nUrl : ${rawPaste}`
                        );
                    } catch (e) {
                        console.error("Erreur Pastebin :", e);
                        return message.reply(
                            `❌ | Échec du téléversement sur Pastebin : ${e.message}`
                        );
                    }
                    break;
                case "file":
                case "-f":
                    const fileFileName = args[1];
                    const fileFilePath = path.join(cmdsPath, fileFileName);
                    if (!fs.existsSync(fileFilePath)) {
                        return message.reply(
                            `Le fichier ${fileFileName} n'existe pas`
                        );
                    }
                    const fileData = fs.readFileSync(fileFilePath, "utf-8");
                    message.reply(fileData);
                    break;
                default:
                    message.reply("Action inconnue spécifiée");
            }
        } catch (error) {
            console.error("Erreur de gestion de commande :", error);
            message.reply(`Échec de la gestion de la commande ! ${error.message}`);
        }
    }
};
