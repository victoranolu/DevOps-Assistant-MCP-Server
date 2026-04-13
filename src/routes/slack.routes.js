const express = require('express');
const router = express.Router();
const verifySlackSignature = require('../middleware/slack.middleware');
const { restartDeployment, getLogs } = require('../services/kubernetes.service');
const { triggerWorkflow } = require('../services/github.service');
const { postMessage } = require('../services/slack.service');

router.post('/command', verifySlackSignature, async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.json({
      response_type: 'ephemeral',
      text: 'Usage: restart <name> <namespace> | deploy <owner> <repo> <workflow> | logs <pod> <namespace>',
    });
  }

  const parts = text.trim().split(/\s+/);
  const action = parts.shift();

  try {
    switch (action) {
      case 'restart': {
        const [name, namespace] = parts;
        if (!name || !namespace) {
          throw new Error('restart requires a deployment name and namespace');
        }
        await restartDeployment(name, namespace);
        return res.json({
          response_type: 'ephemeral',
          text: `Restart requested for deployment *${name}* in namespace *${namespace}*`,
        });
      }
      case 'deploy': {
        const [owner, repo, workflow] = parts;
        if (!owner || !repo || !workflow) {
          throw new Error('deploy requires owner, repo, and workflow');
        }
        await triggerWorkflow(owner, repo, workflow);
        return res.json({
          response_type: 'ephemeral',
          text: `Triggered GitHub Actions workflow *${workflow}* for repo ${owner}/${repo}`,
        });
      }
      case 'logs': {
        const [pod, namespace] = parts;
        if (!pod || !namespace) {
          throw new Error('logs requires pod name and namespace');
        }
        const result = await getLogs(pod, namespace);
        return res.json({
          response_type: 'ephemeral',
          text: `Logs for ${pod} in ${namespace}:\n${result.body.slice(0, 3000)}`,
        });
      }
      default:
        return res.json({
          response_type: 'ephemeral',
          text: 'Unknown command. Use restart, deploy, or logs.',
        });
    }
  } catch (error) {
    return res.json({
      response_type: 'ephemeral',
      text: `Error: ${error.message || 'Unable to process command'}`,
    });
  }
});

router.post('/events', verifySlackSignature, async (req, res) => {
  const body = req.body;

  if (body.type === 'url_verification') {
    return res.send({ challenge: body.challenge });
  }

  if (body.event?.type === 'app_mention' && body.event.channel) {
    const text = `Hello <@${body.event.user}>! Use /devops restart, /devops deploy, or /devops logs to manage your cluster.`;
    try {
      await postMessage(body.event.channel, text);
    } catch (err) {
      console.error('Slack postMessage failed', err.message);
    }
  }

  res.status(200).send();
});

module.exports = router;
