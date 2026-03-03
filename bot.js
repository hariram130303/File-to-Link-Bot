require('dotenv').config();
const { Telegraf } = require('telegraf');
const fs = require('fs');
const axios = require('axios');
const path = require('path');
const { createWriteStream } = require('fs');

const bot = new Telegraf(process.env.BOT_TOKEN);
const BASE_URL = process.env.BASE_URL;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const downloadFile = async (file_id, file_name) => {
  const fileUrlResp = await axios.get(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/getFile?file_id=${file_id}`);
  const filePath = fileUrlResp.data.result.file_path;

  const downloadUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${filePath}`;
  const localPath = path.join(uploadsDir, file_name);

  const writer = createWriteStream(localPath);
  const response = await axios({ url: downloadUrl, method: 'GET', responseType: 'stream' });
  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', () => resolve(file_name));
    writer.on('error', reject);
  });
};

bot.on('document', async (ctx) => {
  const file = ctx.message.document;
  const fileName = file.file_name;
  const fileId = file.file_id;

  try {
    await downloadFile(fileId, fileName);
    const fileLink = `${BASE_URL}/files/${encodeURIComponent(fileName)}`;
    await ctx.reply(`✅ File uploaded!\n🔗 Download link: ${fileLink}`);
  } catch (error) {
    console.error(error);
    await ctx.reply('❌ Failed to upload file.');
  }
});

// Start the bot
bot.launch().then(() => {
  console.log('🤖 Bot is running...');
});

// Optional: Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
