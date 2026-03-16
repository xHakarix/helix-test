const express = require('express');
const router = express.Router();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// VULNERABLE: Command Injection - user input passed to exec
router.post('/ping', (req, res) => {
  const { host } = req.body;
  try {
    const result = execSync(`ping -c 3 ${host}`).toString();
    res.json({ output: result });
  } catch (err) {
    res.status(500).json({ error: 'Ping failed' });
  }
});

// VULNERABLE: Path Traversal - no validation on filename
router.get('/logs/:filename', (req, res) => {
  const logPath = path.join('/var/log/app', req.params.filename);
  try {
    const content = fs.readFileSync(logPath, 'utf8');
    res.type('text/plain').send(content);
  } catch (err) {
    res.status(404).json({ error: 'Log file not found' });
  }
});

// VULNERABLE: Command Injection via template literal
router.post('/backup', (req, res) => {
  const { dbName } = req.body;
  try {
    const output = execSync(`mysqldump ${dbName} > /tmp/backup.sql`).toString();
    res.json({ message: 'Backup created', output });
  } catch (err) {
    res.status(500).json({ error: 'Backup failed' });
  }
});

// VULNERABLE: Arbitrary file write
router.post('/config', (req, res) => {
  const { filename, content } = req.body;
  fs.writeFileSync(path.join('/etc/app/', filename), content);
  res.json({ message: 'Config updated' });
});

module.exports = router;
