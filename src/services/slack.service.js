const axios = require('axios');

async function postMessage(channel, text) {
  if (!process.env.SLACK_BOT_TOKEN) {
    throw new Error('SLACK_BOT_TOKEN not configured');
  }

  return axios.post(
    'https://slack.com/api/chat.postMessage',
    {
      channel,
      text,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}`,
        'Content-Type': 'application/json',
      },
    }
  );
}

module.exports = { postMessage };
