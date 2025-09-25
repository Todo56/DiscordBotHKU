module.exports.registerCommands = function () {
    const { REST, Routes, SlashCommandBuilder } = require('discord.js');
    const fs = require('fs');
    const config = require('./config.production.json');

    return new Promise((resolve, reject) => {
        let messages = {};
        fs.readdir('./messages', {}, function (err, files) {
            files.forEach((file) => {
                messages[file.split('.')[0]] = fs.readFileSync('./messages/' + file).toString();
            });
            const choices = Object.keys(messages)
                .map((key) => ({
                    name: key,
                    value: key,
                }));
            const commands = [
                new SlashCommandBuilder()
                    .setName('sendmessage')
                    .setDescription('Sends a predefined message.')
                    .addStringOption((opt) =>
                        opt
                            .setName('template')
                            .setDescription('Choose a message to send')
                            .setRequired(true)
                            .addChoices(choices)
                    )
                    .toJSON(),
                new SlashCommandBuilder()
                    .setName('say')
                    .setDescription('Sends a defined message.')
                    .addStringOption((opt) =>
                        opt
                            .setName('content')
                            .setDescription('Choose a message to send')
                            .setRequired(true)
                    )
                    .toJSON(),
            ];

            const rest = new REST({ version: '10' }).setToken(config.token);

            async function main() {
                const guildId = config.guildId;
                const appId = config.appId;

                await rest.put(
                    Routes.applicationGuildCommands(appId, guildId),
                    { body: commands }
                );

                console.log('Registered guild commands.');
            }
            main().catch(console.error);
            resolve(messages);
        });
    })
}

module.exports.createCache = function () {
    return new Promise((resolve, reject) => {
        const fs = require("fs");

        fs.mkdir("./cache", { recursive: true }, (dirErr) => {
            if (dirErr) return reject(dirErr);

            fs.access("./cache/youtube.json", fs.constants.F_OK, (accErr) => {
                if (!accErr) {
                    return resolve();
                }

                let config = require("./config.production.json");
                const initial = config ? JSON.stringify(config, null, 2) : "";
                fs.writeFile("./cache/youtube.json", initial, "utf8", (wrErr) => {
                    if (wrErr) return reject(wrErr);
                    resolve();
                });
            });
        });
    });
}