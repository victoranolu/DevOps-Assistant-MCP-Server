// services/github.service.js
const axios = require('axios');

async function triggerWorkflow(owner, repo, workflow) {
  return axios.post(
    `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/dispatches`,
    { ref: 'dev' },
    {
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
      },
    }
  );
}

module.exports = { triggerWorkflow };
