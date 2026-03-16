const express = require('express');
const router = express.Router();
const db = require('../db');

// GET user by ID - safe version (parameterized)
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// GET all users
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
