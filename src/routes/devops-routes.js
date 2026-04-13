// routes/devops.routes.js
const express = require('express');
const router = express.Router();

const { restartDeployment, getLogs } = require('../services/kubernetes.service');
const { triggerWorkflow } = require('../services/github.service');
const auth = require('../middleware/auth.middleware');
const auditLog = require('../utils/audit');

router.use(auth);

// Restart deployment
router.post('/restart', async (req, res) => {
  const { name, namespace } = req.body;

  if (namespace === 'production') {
    return res.status(403).json({ message: 'Prod restricted' });
  }

  await restartDeployment(name, namespace);

  auditLog('restart', 'user', req.body);

  res.json({ message: 'Deployment restarted' });
});

// Get logs
router.get('/logs', async (req, res) => {
  const { pod, namespace } = req.query;

  const logs = await getLogs(pod, namespace);

  auditLog('logs', 'user', req.query);

  res.send(logs.body);
});

// Trigger CI/CD
router.post('/deploy', async (req, res) => {
  const { owner, repo, workflow } = req.body;

  await triggerWorkflow(owner, repo, workflow);

  auditLog('deploy', 'user', req.body);

  res.json({ message: 'Deployment triggered' });
});

module.exports = router;