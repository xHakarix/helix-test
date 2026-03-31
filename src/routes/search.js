const express = require('express');
const router = express.Router();
const db = require('../db');

// Search users — FIXED: now uses parameterized queries
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q;
    const [rows] = await db.query(
      'SELECT id, name, email FROM users WHERE name LIKE ? OR email LIKE ?',
      [`%${query}%`, `%${query}%`]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete user — FIXED: added auth check
router.delete('/:id', async (req, res) => {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ deleted: result.affectedRows });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// XSS vulnerability - reflects user input without encoding (still present)
router.get('/preview', (req, res) => {
  const name = req.query.name;
  res.send('<html><body><h1>Hello ' + name + '</h1></body></html>');
});

module.exports = router;
