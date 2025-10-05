import { spawn } from "child_process";

export default {
    config: {
        name: "shell",
        description: "shell bash",
        role: 1,
        cooldown: 5,
        category: "admin"
    },

    onRun: async function ({ message, args, font }) {
        const input = args.join(" ");
        if (!input) {
            return message.send("Vous ne pouvez pas exécuter une commande vide");
        }
        const runner = spawn(input, { shell: true });

        runner.stdout.on("data", data => {
            message.send(
                `👨‍💻 » | ${font.bold(
                    "Console"
                )}\n_____________________\n${data.toString()}`
            );
        });

        runner.stderr.on("data", data => {
            message.send(
                `👨‍💻» | ${font.bold(
                    "Erreur"
                )}\n________________________\n${data.toString()}`
            );
        });

        runner.on("error", error => {
            message.send(
                `👨‍💻» | ${font.bold("Erreur")}\n________________________\n${
                    error.message
                }`
            );
        });

        runner.on("close", code => {
            if (code !== 0) {
                message.send(
                    `👨‍💻» | ${font.bold(
                        "Code de sortie"
                    )}\n________________________\nLa commande s'est terminée avec le code ${code}`
                );
            }
        });
    }
};
