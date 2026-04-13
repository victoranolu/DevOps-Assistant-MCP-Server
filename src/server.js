// src/server.js
require('dotenv').config();
const express = require('express');
const devopsRoutes = require('./routes/devops-routes');
const slackRoutes = require('./routes/slack.routes');

const app = express();
app.use(express.urlencoded({
  extended: true,
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  },
}));
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  },
}));

app.use('/devops', devopsRoutes);
app.use('/slack', slackRoutes);

app.get('/health', (req, res) => {
  res.send('OK');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`DevOps Assistant running on port ${PORT}`);
});