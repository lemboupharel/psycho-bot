import cron from 'node-cron';

const scheduleExit = () => {

  cron.schedule('0 */12 * * *', () => {

    console.log('Fermeture du processus...');

    process.exit(2);

  });

  console.log('Processus démarré. Il se fermera toutes les 12 heures.');

};

export default scheduleExit;
