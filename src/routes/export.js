const express = require('express');
const router = express.Router();
const db = require('../db');
const { exec } = require('child_process');
const fs = require('fs');

// VULNERABLE: Command injection via export format
router.post('/csv', async (req, res) => {
  const { tableName, columns } = req.body;
  const sql = `SELECT ${columns} FROM ${tableName}`;
  const [rows] = await db.query(sql);

  // VULNERABLE: Command injection in filename
  const filename = req.body.filename || 'export';
  exec(`echo "${JSON.stringify(rows)}" > /tmp/${filename}.csv`, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.download(`/tmp/${filename}.csv`);
  });
});

// VULNERABLE: XML External Entity (XXE) if parsing XML input
router.post('/import-xml', (req, res) => {
  const xmlData = req.body.xml;
  // Directly passing user XML without disabling external entities
  const parseString = require('xml2js').parseString;
  parseString(xmlData, (err, result) => {
    if (err) return res.status(400).json({ error: 'Invalid XML' });
    res.json(result);
  });
});

// VULNERABLE: Server-side template injection
router.post('/report', (req, res) => {
  const { template, data } = req.body;
  // User controls the template string
  const rendered = eval('`' + template + '`');
  res.send(rendered);
});

// VULNERABLE: Prototype pollution via merge
router.post('/settings', (req, res) => {
  const defaultSettings = { theme: 'light', language: 'en', notifications: true };
  const userSettings = req.body;

  // Recursive merge without prototype pollution protection
  function merge(target, source) {
    for (const key in source) {
      if (typeof source[key] === 'object' && source[key] !== null) {
        target[key] = target[key] || {};
        merge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  const settings = merge(defaultSettings, userSettings);
  res.json(settings);
});

// VULNERABLE: Information disclosure - stack trace in response
router.get('/debug', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM secret_config');
    res.json(rows);
  } catch (err) {
    // Leaking full error details including stack trace and DB info
    res.status(500).json({
      error: err.message,
      stack: err.stack,
      sql: err.sql,
      code: err.code,
    });
  }
});

module.exports = router;
