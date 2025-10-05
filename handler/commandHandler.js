async function handler({
  args,
  event,
  sock,
  senderID,
  threadID,
  commandName,
  bot,
  message,
  font,
  proto,
  dataCache,
  saveTable,
  getPrefixesData,
  getTable,
  getUserData,
  getgroupData,
  getUserMoney,
  setgroupBanned,
  setuserBanned
}) {
  try {
    const { config, cooldowns } = global.client;
    const command = await global.client.commands.get(commandName.toLowerCase()) || await global.client.aliases.get(commandName.toLowerCase());
    /**
     * gérer le cooldown ici
     */
    const now = Date.now();
    const cooldownKey = `${senderID}_${commandName.toLowerCase()}`;
    const cooldownTime = command.config.cooldown || 0;
    const cooldownExpiration = cooldowns[cooldownKey] || 0;
    const secondsLeft = Math.ceil((cooldownExpiration - now) / 1000);
    if (cooldownExpiration && now < cooldownExpiration) {
      return message.send(
        `❌ | Veuillez attendre encore ${secondsLeft}s avant d’utiliser cette commande !`
      );
    }
    cooldowns[cooldownKey] = now + cooldownTime * 1000;
    /**
     * gérer les rôles ici
     */
    const role = command.config?.role || 0;
    if (threadID.endsWith("@g.us")) {
      const metadata = await sock.groupMetadata(threadID);
      const groupAdmins = metadata.participants
        .filter((ad) => ad.admin !== null)
        .map((uid) => uid.id);
      if (role == 1) {
        if (
          !config.admins.includes(senderID.replace("@lid", ""))
        ) {
          return message.reply(
            "❌ | Cette commande ne peut être utilisée que par les administrateurs du bot"
          );
        }
      }
      if (role == 2) {
        if (threadID.endsWith("@g.us")) {
          if (!groupAdmins.includes(senderID)) {
            return message.reply(
              "❌ | Cette commande ne peut être utilisée que par les administrateurs du groupe"
            );
          }
        } else {
          message.reply(
            "❌ | Cette commande ne peut être utilisée que dans les groupes"
          );
        }
      }
    } else {
      if (role == 1) {
        if (!event.key.fromMe) {
          return message.reply(
            "❌ | Cette commande ne peut être utilisée que par les administrateurs du bot"
          );
        }
      }
    }
    if(command?.onLoad){
      await command.onLoad({
      sock,
      event,
      args,
      threadID,
      senderID,
      font,
      commandName,
      message,
      bot,
      proto,
      dataCache,
      saveTable,
      getPrefixesData,
      getTable,
      getUserData,
      getgroupData,
      getUserMoney,
      setuserBanned,
      setgroupBanned
    });
    }
    return await command.onRun({
      sock,
      event,
      args,
      threadID,
      senderID,
      font,
      commandName,
      message,
      bot,
      proto,
      dataCache,
      saveTable,
      getPrefixesData,
      getTable,
      getUserData,
      getgroupData,
      getUserMoney,
      setuserBanned,
      setgroupBanned
    });
  } catch (e) {
    message.reply(
      `❌ | Une erreur est survenue lors de l’exécution de la commande : ${e.message}`
    );
    throw new Error(e);
  }
};

export default handler;
