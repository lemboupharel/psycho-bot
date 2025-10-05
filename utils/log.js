import chalk from "chalk";

const log = {
    info: message => {
        console.log(chalk.blue(`[ SYSTÈME FOX | 📀 ] : ${message}`));
    },
    warn: message => {
        console.log(chalk.yellow(`[ SYSTÈME FOX | ⚠️ ] : ${message}`));
    },
    success: message => {
        console.log(chalk.green(`[ SYSTÈME FOX | ✅ ] : ${message}`));
    },
    error: message => {
        console.log(chalk.red(`[ SYSTÈME FOX | ❌ ] : ${message}`));
    }
};

export default log;
