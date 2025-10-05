export default {
  config: {
    name: "help",
    author: "lance",
    version: "1.0.0",
    description: "Affiche la liste de toutes les commandes ou des infos sur une commande spécifique.",
    usage: "help [page] ou help <commande>",
    aliase: ["commands", "cmds", "menu"],
    role: 0,
    category: "utility",
  },
  onRun: async ({ sock, font, args, message, threadID, event }) => {
    const imagesPath = path.join(__dirname, "..", "..", "cache", "tmp");
    const images = fs
      .readdirSync(imagesPath)
      .filter(
        (file) =>
          file.endsWith(".png") ||
          file.endsWith(".jpg") ||
          file.endsWith(".webp")
      );
    const randomImage = images[Math.floor(Math.random() * images.length)];
    const imagePath = path.join(
      __dirname,
      "..",
      "..",
      "cache",
      "tmp",
      randomImage
    );

    const commands = Array.from(global.client.commands.values());
    if (args.length > 0 && !isNaN(args[0])) {
      const pageSize = 20;
      let page = parseInt(args[0], 10) || 1;
      if (page < 1) page = 1;

      const categories = {};
      for (const cmd of commands) {
        const cat = cmd.config?.category || "Non catégorisé";
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(cmd);
      }

      const sortedCats = Object.keys(categories).sort();
      let allLines = [];
      for (const cat of sortedCats) {
        allLines.push(`\n${font.bold(cat)}:`);
        allLines.push(
          ...categories[cat].map(
            (cmd) =>
              `  • ${font.mono(cmd.config.name)}: ${
                cmd.config.description || "pas de description"
              }`
          )
        );
      }

      const totalPages = Math.ceil(allLines.length / pageSize);
      if (page > totalPages) page = totalPages;

      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const pageLines = allLines.slice(start, end);

      let helpMessage = `📜 | ${font.bold("Liste des commandes")}\n\n`;
      helpMessage += pageLines.join("\n") + "\n\n";
      helpMessage += `Page : [${page}/${totalPages}] | Total des commandes : [${commands.length}]\n`;
      helpMessage += `Préfixe : [${font.mono(
        String(global.client.config.PREFIX)
      )}]\n`;
      helpMessage += `Utilisation : help <page> ou help <commande>\n`;

     await sock.sendMessage(threadID, {
        image: {
          url: imagePath,
        },
        caption: helpMessage,
        contextInfo: {
          forwardingScore: 999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: "120363402203764339@newsletter",
            newsletterName: "Laughingfox",
            serverMessageId: 143,
          },
        },
      });
    }
    if (args.length > 0) {
      const cmdName = args[0].toLowerCase();
      const cmd = commands.find(
        (c) =>
          c.config.name.toLowerCase() === cmdName ||
          (Array.isArray(c.config.aliases) &&
            c.config.aliases.map((a) => a.toLowerCase()).includes(cmdName))
      );
      if (!cmd) {
        return message.reply(
          `❌ Aucune commande trouvée avec le nom ou l'alias "${cmdName}".`
        );
      }
      let info = `📝 | ${font.bold("Infos sur la commande")}\n`;
      info += `Nom : ${font.mono(cmd.config.name)}\n`;
      info += `Aliases : ${font.mono(
        Array.isArray(cmd.config.aliases) && cmd.config.aliases.length
          ? cmd.config.aliases.join(", ")
          : "Aucun"
      )}\n`;
      info += `Utilisation : ${
        cmd.config.usage ? font.mono(cmd.config.usage) : "aucune info fournie"
      }\n`;
      info += `Description : ${
        cmd.config.description || "pas de description fournie"
      }\n`;
      info += `Version : ${cmd.config.version || "non renseignée"}\n`;
      info += `Auteur : ${cmd.config.author || "inconnu"}\n`;
      info += `Rôle : ${
        typeof cmd.config.role !== "undefined" ? cmd.config.role : "0"
      }\n`;
      return message.reply(info);
    }
    // Default help page
    const pageSize = 20;
    let page = 1;

    const categories = {};
    for (const cmd of commands) {
      const cat = cmd.config?.category || "Non catégorisé";
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(cmd);
    }

    const sortedCats = Object.keys(categories).sort();
    let allLines = [];
    for (const cat of sortedCats) {
      allLines.push(`\n${font.bold(cat)}:`);
      allLines.push(
        ...categories[cat].map(
          (cmd) =>
            `  • ${font.mono(cmd.config.name)}: ${
              cmd.config.description || "pas de description fournie"
            }`
        )
      );
    }

    const totalPages = Math.ceil(allLines.length / pageSize);
    if (page > totalPages) page = totalPages;

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageLines = allLines.slice(start, end);

    let helpMessage = `📜 | ${font.bold("Liste des commandes")}\n\n`;
    helpMessage += pageLines.join("\n") + "\n\n";
    helpMessage += `Page : [${page}/${totalPages}] | Total des commandes : [${commands.length}]\n`;
    helpMessage += `Préfixe : [${font.mono(
      String(global.client.config.PREFIX)
    )}]\n`;
    helpMessage += `Utilisation : help <page> ou help <commande>\n`;

    return await sock.sendMessage(threadID, {
      image: {
        url: imagePath,
      },
      caption: helpMessage,
      contextInfo: {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: "120363402203764339@newsletter",
          newsletterName: "Laughingfox",
          serverMessageId: 143,
        },
      },
    });
  },
};
