import axios from "axios";

export default {
  config: {
    name: "fbdl",
    cooldown: 30,
    aliese: ["facebook", "fbvideo", "fb"],
    description: "Télécharger des vidéos Facebook",
    category: "media",
    usage: "!fbdl <URL de la vidéo Facebook>"
  },

  async onRun({ sock, event, args }) {
    const chatId = event.key.remoteJid;

    if (args.length === 0) {
      return await sock.sendMessage(
        chatId,
        {
          text: "Veuillez fournir une URL de vidéo Facebook.\nUtilisation : !fbdl <URL de la vidéo Facebook>"
        },
        { quoted: event }
      );
    }
    const url = args.join("");
    if (!url.match(/^https?:\/\/(www\.)?facebook\.com\/(?:.+\/videos\/.+|watch\/.+|\d+\/videos\/.+|.*\/videos\/\d+|story\.php\?story_fbid=\d+&id=\d+|video\.php\?v=\d+|share\/r\/.+)/i)) {
      return await sock.sendMessage(
        chatId,
        {
          text: "URL de vidéo Facebook invalide. Veuillez fournir une URL valide."
        },
        { quoted: event }
      );
    }

    try {
      const apiUrl = `https://myapi-2f5b.onrender.com/fbvideo/search?url=${encodeURIComponent(url)}`;
      const response = await axios.get(apiUrl);
      const data = response.data;

      if (!data || !data.hd) {
        return await sock.sendMessage(
          chatId,
          {
            text: "Impossible de récupérer le lien de téléchargement. Veuillez réessayer plus tard."
          },
          { quoted: event }
        );
      }

      await sock.sendMessage(
        chatId,
        {
          video: { url: data.hd },
          mimetype: "video/mp4",
          caption: "Voici votre vidéo Facebook"
        },
        { quoted: event }
      );
    } catch (error) {
      await sock.sendMessage(
        chatId,
        {
          text: "Une erreur s'est produite lors du téléchargement de la vidéo. Veuillez réessayer plus tard."
        },
        { quoted: event }
      );
    }
  }
};
