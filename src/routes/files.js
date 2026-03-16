const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

// VULNERABLE: Path Traversal - user controls the file path entirely
router.get('/download', (req, res) => {
  const filePath = req.query.path;
  const content = fs.readFileSync(filePath, 'utf8');
  res.send(content);
});

// VULNERABLE: Arbitrary file upload with no validation
router.post('/upload', (req, res) => {
  const { filename, data } = req.body;
  const dest = path.join('/uploads', filename);
  fs.writeFileSync(dest, Buffer.from(data, 'base64'));
  res.json({ message: 'Uploaded', path: dest });
});

// VULNERABLE: Directory listing with path traversal
router.get('/list', (req, res) => {
  const dir = req.query.dir || '/uploads';
  const files = fs.readdirSync(dir);
  res.json({ directory: dir, files });
});

// VULNERABLE: Command injection via filename in conversion
router.post('/convert', (req, res) => {
  const { inputFile, outputFormat } = req.body;
  exec(`convert ${inputFile} output.${outputFormat}`, (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ output: stdout });
  });
});

// VULNERABLE: SSRF - user controls the URL
router.get('/proxy', async (req, res) => {
  const url = req.query.url;
  const response = await fetch(url);
  const data = await response.text();
  res.send(data);
});

// VULNERABLE: Zip slip - no path validation on extracted entries
router.post('/extract', (req, res) => {
  const { archivePath, destDir } = req.body;
  exec(`unzip ${archivePath} -d ${destDir}`, (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ output: stdout });
  });
});

module.exports = router;
