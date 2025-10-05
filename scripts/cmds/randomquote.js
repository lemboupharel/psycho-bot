import axios from "axios";

export default {
  config: {
    name: "randomquote",
    cooldown: 5,
    aliase: ["quote", "inspirobot", "inspire"],
    description: "Obtenir une citation inspirante aléatoire sous forme d'image.",
    category: "utilitaire",
    usage: `${global.client.config.PREFIX}randomquote`
  },
  async onRun({ sock, event }) {
    const chatId = event.key.remoteJid;
    const fs = await import('fs');
    const path = await import('path');
    const os = await import('os');
    try {
      const apiUrl = "https://apis-keith.vercel.app/random/inspirobot";
      const imgBufferRes = await axios.get(apiUrl, { responseType: 'arraybuffer' });
      const imgBuffer = Buffer.from(imgBufferRes.data, 'binary');
      const tmpFileName = `inspirobot_${Date.now()}.jpg`;
      const tmpFilePath = path.join(os.tmpdir(), tmpFileName);
      fs.writeFileSync(tmpFilePath, imgBuffer);
      await sock.sendMessage(chatId, {
        image: { url: tmpFilePath },
        caption: "🖼️ Citation inspirante aléatoire"
      }, { quoted: event });
      fs.unlink(tmpFilePath, err => {
        if (err) console.error('Échec de la suppression du fichier temporaire :', err);
      });
    } catch (error) {
      await sock.sendMessage(chatId, { text: `Erreur lors de la récupération de la citation : ${error.message}` }, { quoted: event });
    }
  }
};
