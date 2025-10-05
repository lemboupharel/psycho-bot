import { Sticker, StickerTypes } from "wa-sticker-formatter";
import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  config: {
    name: "sticker",
    description: "Créer un sticker à partir d'une image, GIF ou courte vidéo.",
    usage: ".sticker (répondre à un média)",
    role: 0,
    cooldown: 5,
    aliases: ["sticker", "stik"],
    category: "media",
  },
  onRun: async ({ sock, event }) => {
    const quoted = event.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const jid = event.key.remoteJid;

    const sendText = async (text) => {
      await sock.sendMessage(jid, { text }, { quoted: event });
    };

    if (!quoted) {
      await sendText("Veuillez répondre à une image, un GIF ou une courte vidéo pour créer un sticker.");
      return;
    }

    let mediaBuffer;
    if (quoted.imageMessage) {
      mediaBuffer = await downloadMediaMessage(
        { message: { imageMessage: quoted.imageMessage } },
        "buffer"
      );
    } else if (quoted.videoMessage) {
      if (quoted.videoMessage.seconds > 10) {
        await sendText("Vidéo trop longue. Veuillez utiliser une vidéo de moins de 10 secondes.");
        return;
      }
      mediaBuffer = await downloadMediaMessage(
        { message: { videoMessage: quoted.videoMessage } },
        "buffer"
      );
    } else if (quoted.stickerMessage && quoted.stickerMessage.isAnimated) {
      mediaBuffer = await downloadMediaMessage(
        { message: { stickerMessage: quoted.stickerMessage } },
        "buffer"
      );
    } else {
      await sendText("Type de média non pris en charge. Veuillez répondre à une image, un GIF ou une courte vidéo.");
      return;
    }

    try {
      const sticker = new Sticker(mediaBuffer, {
        type: StickerTypes.FULL,
        pack: "sypher",
        author: "lance",
      });
      const stickerBuffer = await sticker.toBuffer();
      await sock.sendMessage(jid, { sticker: stickerBuffer }, { quoted: event });
    } catch (e) {
      await sendText("Échec de la création du sticker : " + e.message);
    }
  },
};
