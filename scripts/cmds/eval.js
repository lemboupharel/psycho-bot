import util from "util";

export default {
  config: {
    name: "eval",
    countdown: 5,
    role: 1, // 🔒 make sure only bot owner can use this
    description: "Execute JavaScript code",
    category: "admin",
    usage: "eval <code>"
  },

  onRun: async ({ args, message, senderID }) => {
    // restrict to you only
    const OWNER_ID = "your-whatsapp-jid-here"; 
    if (senderID !== OWNER_ID) {
      return message.reply("❌ You are not authorized to use eval.");
    }

    const code = args.join(" ");
    if (!code) return message.reply("⚠️ Provide code to evaluate.");

    try {
      let result = await eval(`(async () => { ${code} })()`);
      
      // pretty-print result safely
      if (typeof result !== "string") {
        result = util.inspect(result, { depth: 2 });
      }

      if (result.length > 3000) {
        // avoid sending huge output
        result = result.slice(0, 3000) + "\n... [output truncated]";
      }

      message.reply("✅ Result:\n" + result);
    } catch (error) {
      message.reply("❌ Error:\n" + error.stack);
    }
  }
};
