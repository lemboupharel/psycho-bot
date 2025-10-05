export default async ({
            sock,
            event,
            threadID,
            senderID,
            proto,
            font,
            bot,
            message,
            args,
            dataCache,
            saveTable,
            getPrefixesData,
            getTable,
            getUserData,
            getgroupData,
            getUserMoney,
            setuserBanned,
            setgroupBanned
   }) => {
     try {
       const cmdsArray = Array.from(global.client.commands.values());
       for (const cmd of cmdsArray) {
         if (cmd?.onChat) {
           await cmd.onChat({
              sock,
              event,
              threadID,
              senderID,
              proto,
              font,
              bot,
              message,
              args,
              dataCache,
              saveTable,
              getPrefixesData,
              getTable,
              getUserData,
              getgroupData,
              getUserMoney,
              setuserBanned,
              setgroupBanned
           });
         }
       }
     } catch (error) {
       message.send("Échec de l'exécution de onChat. Vérifiez la console pour connaître l'erreur");
       console.log(error);
     }
}
