const express = require('express');
const router = express.Router();
const db = require('../db');

// VULNERABLE: Command injection via unsanitized input
router.get('/backup', async (req, res) => {
  const table = req.query.table;
  const { execSync } = require('child_process');
  const output = execSync(`mysqldump -u root ${table} > /tmp/backup.sql`);
  res.json({ status: 'backup complete', output: output?.toString() });
});

// VULNERABLE: Path traversal in file read
router.get('/logs', async (req, res) => {
  const fs = require('fs');
  const logFile = req.query.file || 'app.log';
  const content = fs.readFileSync(`/var/log/${logFile}`, 'utf8');
  res.json({ content });
});

module.exports = router;

// VULNERABLE: SSRF via user-supplied URL
router.get('/fetch', async (req, res) => {
  const url = req.query.url;
  const response = await fetch(url);
  const data = await response.text();
  res.send(data);
});
