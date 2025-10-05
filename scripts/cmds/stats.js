import os from "os";
import si from "systeminformation";

export default {
    config: {
        name: "stats",
        description: "Vérifier les informations du bot et du VPS",
        usage: "!ping",
        category: "utilitaire",
        role: 0
    },
    onRun: async ({ sock, event, threadID, args, font, getTable }) => {
        const start = Date.now();
        const msg = await sock.sendMessage(threadID, {
            text: `...Chargement...`
        });

        const sysInfo = await si.system();
        const cpuInfo = await si.cpu();
        const memInfo = await si.mem();
        const nodeInfo = process.versions.node;
        const latency = Date.now() - start;

        const users = await getTable("userData");
        const threads = await getTable("groupData");

        const report = `
${font.bold("Statut du Bot")}
• Latence : ${latency}ms
• Temps de fonctionnement : ${formatUptime(process.uptime() * 1000)}
• Cœurs CPU : ${os.cpus().length}
• Modèle CPU : ${cpuInfo.model}
• Vitesse CPU : ${cpuInfo.speed} GHz

${font.bold("Utilisation de la mémoire")}
• Total : ${formatBytes(memInfo.total)}
• Utilisée : ${formatBytes(memInfo.active)}
• Libre : ${formatBytes(memInfo.free)}

${font.bold("Informations système")}
• Plateforme : ${os.platform()} (${os.arch()})
• Nom d'hôte : ${os.hostname()}
• Node.js : ${nodeInfo}
• OS : ${getOSInfo()}

${font.bold("Informations du Bot")}
• Utilisateurs : ${users.length}
• Discussions : ${threads.length}
`;

        await sock.sendMessage(threadID, {
            text: report,
            edit: msg.key
        });
    }
};

function formatBytes(bytes) {
    const units = ["B", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatUptime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    return `${days}j ${hours % 24}h ${minutes % 60}m ${seconds % 60}s`;
}

function getOSInfo() {
    return `${os.type()} ${os.release()} ${os.arch()}`;
}
