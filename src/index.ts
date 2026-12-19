import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

function getChristmasCountdown(now = new Date()): string {
    let christmas = Date.UTC(now.getUTCFullYear(), 11, 25);

    if (christmas <= now.getTime()) {
        christmas = Date.UTC(now.getUTCFullYear() + 1, 11, 25);
    }

    let remaining = christmas - now.getTime();
    const days = Math.floor(remaining / 86_400_000);
    remaining %= 86_400_000;
    const hours = Math.floor(remaining / 3_600_000);
    remaining %= 3_600_000;
    const minutes = Math.floor(remaining / 60_000);
    const seconds = Math.floor((remaining % 60_000) / 1_000);

    return `${days} days, ${hours} hours, ${minutes} minutes, and ${seconds} seconds until Christmas (UTC)!`;
}





(async () =>  {
    app.use(async ({ body, next }) => {
        app.logger.info(`incoming: ${JSON.stringify(body).slice(0, 200)}`);
        await next();
    });



    app.event('member_joined_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`Welcome to the channel, <@${event.user}>!`);
        }  
    });

    app.event('member_left_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`Goodbye, <@${event.user}>!`);
        }  
    });


    app.command("/snake-countdown", async ({ ack, respond }) => {
        await ack();
        await respond({
            response_type: "ephemeral",
            text: getChristmasCountdown(),
        });
    });

    app.command("/snake-hiss", async ({ ack, respond }) => {
        await ack();
        await respond({
            response_type: "ephemeral",
            text: "Sssssssssssss! 🐍",  
        });
    });

    // sister told me the Number() was imporant bc those are strings and we need numbers for the port 
    await app.start(Number(process.env.PORT) || 3000);

    app.logger.info('Your Slack bot is running!')
})();
