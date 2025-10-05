import fetch from "node-fetch";

const getResponse = async (key) => {
  const res = await fetch(`https://kaiz-apis.gleeze.com/api/lyrics?title=${encodeURIComponent(key)}&apikey=${global.client.config.keys.kaiz}`);
  if (!res.ok)
    throw new Error("Échec de la récupération de la réponse depuis l’API. Assurez-vous d’avoir défini la clé API dans la configuration.");
  const data = await res.json();
  return data;
};

export default {
  config: {
    name: "lyrics",
    category: "utilitaire",
    cooldown: 5,
  },
  onRun: async ({ message, args, font }) => {
    try {
      const prompt = args.join(" ");
      const response = await getResponse(prompt);
      let body = "";
      body += `*titre* : ${response.title}\n\n`;
      body += `${response.lyrics}\n`;
      body += "> propulsé par lance";
      await message.sendImage(body, response.thumbnail);
    } catch (error) {
      console.log(error);
      message.reply(`une erreur est survenue : ${error.message}`);
    }
  }
};
