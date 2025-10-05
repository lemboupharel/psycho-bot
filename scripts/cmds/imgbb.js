import fs from "fs";
import path from "path";
import utils from "../../utils/utils.js";
import { downloadMediaMessage } from "@whiskeysockets/baileys";
import os from "os";

export default {
    config: {
        name: "imgbb",
        cooldown: 10,
        aliase: ["img", "imgbb"],
        description: "Téléverse une image sur imgbb et obtient un lien.",
        category: "média",
        usage: `${global.client.config.PREFIX}imgbb <chemin du fichier image>`
    },

    async onRun({ sock, event, args }) {
        const chatId = event.key.remoteJid;
        const quoted = event.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        let buffer, ext = "jpg";
        if (quoted && quoted.imageMessage) {
            buffer = await downloadMediaMessage({ message: { imageMessage: quoted.imageMessage } }, "buffer");
            ext = "jpg";
        } else if (quoted && quoted.videoMessage) {
            buffer = await downloadMediaMessage({ message: { videoMessage: quoted.videoMessage } }, "buffer");
            ext = "mp4";
        } else if (quoted && quoted.stickerMessage && quoted.stickerMessage.isAnimated === false) {
            buffer = await downloadMediaMessage({ message: { stickerMessage: quoted.stickerMessage } }, "buffer");
            ext = "webp";
        } else {
            return await sock.sendMessage(
                chatId,
                { text: "Veuillez répondre à un message contenant une image, une vidéo ou un autocollant pour le téléverser sur imgbb." },
                { quoted: event }
            );
        }

        // Enregistrer le buffer dans un fichier temporaire
        const tmpFileName = `imgbb_upload_${Date.now()}.${ext}`;
        const tmpFilePath = path.join(os.tmpdir(), tmpFileName);
        fs.writeFileSync(tmpFilePath, buffer);

        try {
            const result = await utils.uploadToImgbb(tmpFilePath);
            console
            if (result && result.url) {
                await sock.sendMessage(
                    chatId,
                    { text: `Image téléversée avec succès !\nURL : ${result.url}` },
                    { quoted: event }
                );
            } else {
                await sock.sendMessage(
                    chatId,
                    { text: `Échec du téléversement de l'image. Veuillez réessayer plus tard.` },
                    { quoted: event }
                );
            }
        } catch (error) {
            await sock.sendMessage(
                chatId,
                { text: `Erreur lors du téléversement de l'image : ${error.message}` },
                { quoted: event }
            );
        } finally {
            fs.unlinkSync(tmpFilePath);
        }
    }
};
