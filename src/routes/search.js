const express = require('express');
const router = express.Router();
const db = require('../db');

// VULNERABLE: SQL Injection - user input concatenated into query
router.get('/', async (req, res) => {
  try {
    const query = req.query.q;
    const [rows] = await db.query(
      `SELECT * FROM products WHERE name LIKE '%${query}%' OR description LIKE '%${query}%'`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});

// VULNERABLE: SQL Injection - order by injection
router.get('/advanced', async (req, res) => {
  try {
    const { category, sort, order } = req.query;
    const sql = `SELECT * FROM products WHERE category = '${category}' ORDER BY ${sort} ${order}`;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});

module.exports = router;
