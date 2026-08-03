const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/backup', async (req, res) => {
  const table = req.query.table;
  if (!/^[\w]+$/.test(table)) {
    return res.status(400).json({ error: 'Invalid table name' });
  }
  const { execSync } = require('child_process');
  const output = execSync(`mysqldump -u root ${table} > /tmp/backup.sql`);
  res.json({ status: 'backup complete', output: output?.toString() });
});

router.get('/logs', async (req, res) => {
  const fs = require('fs');
  const logFile = req.query.file || 'app.log';
  if (!/^[a-zA-Z0-9._-]+$/.test(logFile)) {
    return res.status(400).json({ error: 'Invalid file name' });
  }
  const content = fs.readFileSync(`/var/log/${logFile}`, 'utf8');
  res.json({ content });
});

router.get('/fetch', async (req, res) => {
  const url = req.query.url;
  if (!/^https?:\/\/[^\/.]+(\.[^\/.]+)+\//.test(url)) {
    return res.status(400).json({ error: 'Invalid URL' });
  }
  const response = await fetch(url);
  const data = await response.text();
  res.send(data);
});

module.exports = router;