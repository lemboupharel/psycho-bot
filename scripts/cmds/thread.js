export default {
  config: {
    name: "thread",
    description: "Bannir, débannir ou lister les groupes utilisant le bot",
    usage: ".thread ban|-b | .thread unban|-un | .thread list|-l",
    role: 2,
    cooldown: 5,
    aliases: ["g","td"],
    category: "groupe",
  },
  onRun: async ({ threadID, args, message, setgroupBanned, getTable }) => {
    const action = (args[0] || "").toLowerCase();

    if (action === "ban" || action === "-b") {
      await setgroupBanned(threadID, true);
      await message.reply("Ce groupe a été banni de l'utilisation du bot.");
    } else if (action === "unban" || action === "-un") {
      await setgroupBanned(threadID, false);
      await message.reply("Ce groupe a été débanni.");
    } else if (action === "list" || action === "-l") {
      const groups = await getTable("groupData");
      console.log("Groups in database:", groups);
      if (!groups.length) {
        await message.reply("Aucun groupe trouvé dans la base de données.");
        return;
      }
      let msg = [];
      for (const n of groups) {
        if (msg.includes("• " + String(n.name))) {
          continue;
        }
        msg.push("• " + String(n.name));
      }
      const names = msg.join(`\n`);
      await message.reply(`Groupes dans la base de données :\n${names}`);
    } else if ((action === "find" || action === "-f" || action === "-s") && args[1]) {
      const query = args.slice(1).join(" ").toLowerCase();
      const groups = await getTable("groupData");
      const found = groups.find(
        g => {
          if (g.name === query || g.name.toLowerCase() === query) return true;
        }
      );
      if (found) {
        await message.reply(
          `Groupe trouvé :\nNom : ${found.name || "Inconnu"}\nID : ${found.id || found.uid || "Inconnu"}`
        );
      } else {
        await message.reply("Aucun groupe ne correspond à votre recherche.");
      }
    } else {
      await message.reply("Utilisation : .group ban|-b | .group unban|-un | .group list|-l | .group find <nom|id>");
    }
  },
};
