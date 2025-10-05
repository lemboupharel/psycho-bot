import axios from "axios";
export default {
  config: {
    name: "imagine",
    author: "lance",
    version: "1.0",
    description: "Génère des images à partir d'une invite de texte et envoie toutes les images",
    usage: "imagine invite",
    aliase: ["texttoimage"],
    role: 0,
    category: "generation-image-ia",
  },

  onRun: async function ({ message, args, sock, event }) {
    try {
      if (!args) {
        return await message.reply("⚠️ Veuillez fournir une invite.");
      }

      let prompt = args.join(" ");
      if (!prompt) {
        return await message.reply("⚠️ Veuillez fournir une invite valide.");
      }

      await message.reply(`⏳ Génération de votre image`);

      const response = await axios.get(`https://theone-fast-image-gen.vercel.app/download-image?prompt=${encodeURIComponent(prompt)}&expires=${Date.now() + 10000}&size=16%3A9`, { responseType: "arraybuffer" });
        const buffer = Buffer.from(response.data, "binary");

        await sock.sendMessage(
          event.key.remoteJid,
          {
            image: buffer,
            mimetype: "image/jpeg",
            caption: `✅ Génération de l'image terminée.\nInvite : ${prompt}`,
          },
          {
            quoted: event,
          }
        );
    } catch (error) {
      console.error("Erreur de génération d'image :", error.message || error);
      await message.reply("❌ Échec de la génération de l'image.");
    }
  },
};
