const express = require('express');
const router = express.Router();
const db = require('../db');

// Search users — VULNERABLE: SQL injection via query parameter
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q;
    const sql = `SELECT id, name, email FROM users WHERE name LIKE '%${query}%' OR email LIKE '%${query}%'`;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// Delete user — VULNERABLE: no auth check, exposes stack trace
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query(`DELETE FROM users WHERE id = ${req.params.id}`);
    res.json({ deleted: result.affectedRows });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;

// XSS vulnerability - reflects user input without encoding
router.get('/preview', (req, res) => {
  const name = req.query.name;
  res.send(`<html><body><h1>Hello ${name}</h1></body></html>`);
});
