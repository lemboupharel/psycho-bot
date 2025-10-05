import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  config: {
    name: "extract",
    description: "Extract and resend view-once images, videos, or audio.",
    usage: ".extract (reply to a view-once media)",
    role: 0,
    cooldown: 5,
    aliases: ["extract", "ex"],
    category: "media",
  },

  onRun: async ({ sock, event }) => {
    const quoted = event.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const jid = event.key.remoteJid;

    const sendText = async (text) => {
      await sock.sendMessage(jid, { text }, { quoted: event });
    };

    if (!quoted) {
      return sendText("⚠️ Please reply to a *view-once* image, video, or audio.");
    }

    // unwrap if it's inside viewOnceMessage
    const viewOnce = quoted.viewOnceMessageV2?.message || quoted.viewOnceMessage?.message || quoted;

    let type;
    if (viewOnce.imageMessage) type = "image";
    else if (viewOnce.videoMessage) type = "video";
    else if (viewOnce.audioMessage) type = "audio";
    else return sendText("❌ Unsupported or non-view-once media type.");

    try {
      const buffer = await downloadMediaMessage(
        { message: viewOnce }, // properly pass message object
        "buffer"
      );

      if (type === "image") {
        await sock.sendMessage(jid, { image: buffer }, { quoted: event });
      } else if (type === "video") {
        await sock.sendMessage(jid, { video: buffer }, { quoted: event });
      } else if (type === "audio") {
        await sock.sendMessage(jid, { audio: buffer, mimetype: "audio/mp4" }, { quoted: event });
      }
    } catch (e) {
      console.error("Extract error:", e);
      await sendText("❌ Failed to extract media: " + e.message);
    }
  },
};
