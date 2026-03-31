const express = require('express');
const router = express.Router();
const db = require('../db');
const { buildWhereClause, sanitizeSearch } = require('../utils/sanitize');

// GET user by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// GET all users with filters + sorting
router.get('/', async (req, res) => {
  try {
    const filters = {};
    if (req.query.role) filters.role = req.query.role;
    if (req.query.status) filters.status = req.query.status;

    const { clause, values } = buildWhereClause(filters, {
      orderBy: req.query.sort,
      orderDir: req.query.dir,
      like: req.query.search ? { name: req.query.search } : undefined,
    });
    const [rows] = await db.query(`SELECT id, name, email, role FROM users ${clause}`, values);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Search users by name
router.get('/search', async (req, res) => {
  try {
    const query = sanitizeSearch(req.query.q);
    const [rows] = await db.query(
      'SELECT id, name, email FROM users WHERE name LIKE ?',
      [`%${query}%`]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
