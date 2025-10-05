import axios from "axios";

export default {
    config: {
        name: "bibleverse",
        cooldown: 5,
        aliase: ["verse", "bible", "randomverse"],
        description: "Obtenir un verset biblique aléatoire.",
        category: "étude",
        usage: `${global.client.config.PREFIX}bibleverse`
    },

    async onRun({ sock, event }) {
        const chatId = event.key.remoteJid;
        try {
            const apiUrl = "https://api.ccprojectsapis-jonell.gleeze.com/api/randomverse";
            const response = await axios.get(apiUrl);
            const data = response.data;
            if (!data || !data.reference || !data.text) {
                return await sock.sendMessage(
                    chatId,
                    { text: "Échec de la récupération d’un verset biblique. Veuillez réessayer plus tard." },
                    { quoted: event }
                );
            }
            let verseMsg = `📖 *${data.reference}*\n\n${data.text}\n\n_Traduction : ${data.translation_name}_`;
            await sock.sendMessage(
                chatId,
                { text: verseMsg },
                { quoted: event }
            );
        } catch (error) {
            await sock.sendMessage(
                chatId,
                { text: `Erreur lors de la récupération du verset biblique : ${error.message}` },
                { quoted: event }
            );
        }
    }
};
