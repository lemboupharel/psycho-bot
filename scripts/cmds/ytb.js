import axios from "axios";
import fs from "fs";
import path from "path";
import os from "os";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default {
    config: {
        name: "ytb",
        cooldown: 30,
        aliese: ["youtube", "y", "yt"],
        description: "télécharger des vidéos YouTube",
        category: "media",
        usage: `${global.client.config.PREFIX}ytb -a|-v <votre recherche>`
    },

    async onRun({ sock, event, args }) {
        const chatId = event.key.remoteJid;

        if (args.length === 0) {
            return await sock.sendMessage(
                chatId,
                {
                    text: "Veuillez fournir une requête de recherche.\nUtilisation : !ytb audio <requête> ou !ytb video <requête>"
                },
                { quoted: event }
            );
        }

        let type = null;
        if (
            args[0].toLowerCase() === "audio" ||
            args[0].toLowerCase() === "-a"
        ) {
            type = "audio";
            args.shift();
        } else if (
            args[0].toLowerCase() === "video" ||
            args[0].toLowerCase() === "-v"
        ) {
            type = "video";
            args.shift();
        } else {
            return await sock.sendMessage(
                chatId,
                {
                    text: "Veuillez spécifier le type audio (-a) ou vidéo (-v).\nUtilisation : !ytb audio <requête> ou !ytb video <requête>"
                },
                { quoted: event }
            );
        }

        const query = args.join(" ").trim();
        if (!query) {
            return await sock.sendMessage(
                chatId,
                { text: "Veuillez fournir une requête de recherche après le type." },
                { quoted: event }
            );
        }

        try {
            const apiUrl = `https://noobs-api.top/dipto/ytFullSearch?songName=${encodeURIComponent(
                query
            )}`;
            const response = await axios.get(apiUrl);
            const results = response.data;

            if (!Array.isArray(results) || results.length === 0) {
                return await sock.sendMessage(
                    chatId,
                    { text: `Aucun résultat trouvé pour "${query}".` },
                    { quoted: event }
                );
            }

            const videos = results.slice(0, 5);

            let listevent = `🎵 *Résultats de recherche YouTube ${
                type === "audio" ? "Audio" : "Vidéo"
            } pour :* ${query}\n\n`;
            videos.forEach((video, i) => {
                listevent += `*${i + 1}.* ${video.title}\n`;
                listevent += `   ⏱️ ${video.time} | 📺 ${video.channel.name}\n`;
            });
            listevent +=
                "_Répondez avec le numéro (1-5) pour sélectionner et télécharger._";

            const sentevent = await sock.sendMessage(chatId, {
                text: listevent,
                quoted: event
            });
            global.client.replies.set(sentevent.key.id, {
                commandName: this.config.name,
                videos: videos,
                type: type
            });
        } catch (error) {
            console.error("Erreur de recherche :", error);
            await sock.sendMessage(
                chatId,
                { text: "Échec de la recherche sur YouTube. Veuillez réessayer plus tard." },
                { quoted: event }
            );
        }
    },
    onReply: async ({ sock, event, args, data, threadID, senderID }) => {
        const { videos, type } = data;
        try {
            await downloadAndSendMedia(
                videos,
                threadID,
                event,
                type,
                sock,
                args
            );
        } catch (err) {
            console.log(err);
            message.reply(
                "Une erreur est survenue. Veuillez réessayer. Si l'erreur persiste plus de 5 fois, contactez l'administrateur pour résoudre le problème."
            );
        }
    }
};

const getData = async (url, type) => {
    try {
        const start = new Date();
        const response = await axios.post(
            "https://ytdownload.in/api/allinonedownload",
            {
                contentType: type,
                quality: null,
                url: url
            },
            {
                headers: {
                    Accept: "*/*",
                    "Accept-Encoding": "gzip, deflate, br, zstd",
                    "Accept-Language": "fr-FR,fr;q=0.5",
                    Connection: "keep-alive",
                    "Content-Type": "application/json",
                    Cookie: "_ga_YLV6Y36HY1=GS1.1.1746473863.1.1.1746473912.0.0.0; _ga=GA1.1.739180884.1746473864",
                    Host: "ytdownload.in",
                    Origin: "https://ytdownload.in",
                    Priority: "u=0",
                    Referer: "https://ytdownload.in/",
                    "Sec-Fetch-Dest": "empty",
                    "Sec-Fetch-Mode": "cors",
                    "Sec-Fetch-Site": "same-origin",
                    "User-Agent":
                        "Mozilla/5.0 (X11; Linux x86_64; rv:137.0) Gecko/20100101 Firefox/137.0"
                }
            }
        );
        if (response.data.responseFinal) {
            const end = new Date();
            const time = (end - start) / 1000;
            response.data["timetaken"] = time + " secondes";
        }
        return response.data.responseFinal;
    } catch (error) {
        console.error(error);
    }
};

const downloadAndSendMedia = async (
    videos,
    chatId,
    event,
    type,
    sock,
    body
) => {
    try {
        const choice = parseInt(body.trim());
        if (isNaN(choice) || choice < 1 || choice > videos.length) {
            return await sock.sendMessage(
                chatId,
                {
                    text: "❌ Sélection invalide. Veuillez répondre avec un numéro entre 1 et 5."
                },
                { quoted: event }
            );
        }

        const selectedVideo = videos[choice - 1];
        await sock.sendMessage(
            chatId,
            { text: `Récupération de votre ${type} depuis :\n${selectedVideo.title}` },
            { quoted: event }
        );

        const format = type === "audio" ? "mp3" : "mp4";
        const dlData = await getData(
            String("https://www.youtube.com/watch?v=" + selectedVideo.id),
            String(type === "audio" ? "audio" : "video")
        );

        console.log(dlData);
        if (!dlData || !dlData.videoUrl) {
            return await sock.sendMessage(
                chatId,
                { text: "Informations de téléchargement introuvables." },
                { quoted: event }
            );
        }

        const downloadUrl = dlData.videoUrl;
        const tmpFileName = `${selectedVideo.title
            .replace(/[<>:"\/\\|?*\x00-\x1F]/g, "")
            .slice(0, 40)}.${format}`;
        const tmpFilePath = path.join(__dirname, "cache", tmpFileName);

        const writer = fs.createWriteStream(tmpFilePath);

        const responseStream = await axios({
            url: downloadUrl,
            method: "GET",
            responseType: "stream"
        });

        responseStream.data.pipe(writer);

        await new Promise((resolve, reject) => {
            writer.on("finish", resolve);
            writer.on("error", reject);
        });

        if (type === "audio") {
            await sock.sendMessage(
                chatId,
                {
                    audio: { url: tmpFilePath },
                    mimetype: "audio/mpeg",
                    fileName: tmpFileName,
                    ptt: false,
                    caption: selectedVideo.title
                },
                { quoted: event }
            );
        } else {
            await sock.sendMessage(
                chatId,
                {
                    video: { url: tmpFilePath },
                    mimetype: "video/mp4",
                    fileName: tmpFileName,
                    caption: selectedVideo.title
                },
                { quoted: event }
            );
        }

        fs.unlink(tmpFilePath, err => {
            if (err) console.error("Échec de la suppression du fichier temporaire :", err);
        });
    } catch (err) {
        console.log(err);
        await sock.sendMessage(
            chatId,
            {
                text: "Échec du téléchargement/envoi du fichier. Veuillez réessayer plus tard."
            },
            { quoted: event }
        );
    }
};
