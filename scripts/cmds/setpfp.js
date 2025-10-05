import fs from "fs";
import path , { dirname } from "path";
import sharp from "sharp";
import { downloadContentFromMessage } from "@whiskeysockets/baileys";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url))

export default {
  config: {
    name: "setpfp",
    role: 1,
    description: "définir la photo de profil du compte du bot",
    category: "admin",
    cooldown: 5
  }, 

  async onRun({ sock, event }) {
    try {
      const quoted = event.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const imageMessage = quoted?.imageMessage || event.message?.imageMessage;

      if (!imageMessage) {
        return sock.sendMessage(
          event.key.remoteJid,
          { text: "⚠️ Veuillez envoyer ou répondre à une image avec la commande `.setpfp`." },
          { quoted: event }
        );
      }

      const stream = await downloadContentFromMessage(imageMessage, "image");

      let buffer = Buffer.alloc(0);
      for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk]);
      }

      const resizedBuffer = await sharp(buffer)
        .resize(640, 640, { fit: "cover" })
        .jpeg()
        .toBuffer();

      const filePath = path.join(__dirname,"cache", "tmp-pfp.jpg");
      fs.writeFileSync(filePath, resizedBuffer);

      await sock.updateProfilePicture(sock.user.id, resizedBuffer);

      fs.unlinkSync(filePath);

      await sock.sendMessage(
        event.key.remoteJid,
        { text: "✅ La photo de profil du bot a été mise à jour avec succès !" },
        { quoted: event }
      );
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la photo de profil :", error);
      await sock.sendMessage(
        event.key.remoteJid,
        { text: "❌ Échec de la mise à jour de la photo de profil." },
        { quoted: event }
      );
    }
  },
};
