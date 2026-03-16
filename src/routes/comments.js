const express = require('express');
const router = express.Router();
const db = require('../db');

// VULNERABLE: Stored XSS - comment body inserted without sanitization
router.post('/', async (req, res) => {
  const { postId, userId, body } = req.body;
  await db.query(
    `INSERT INTO comments (post_id, user_id, body, created_at) VALUES (${postId}, ${userId}, '${body}', NOW())`
  );
  res.json({ message: 'Comment added' });
});

// VULNERABLE: SQL injection + XSS in search
router.get('/search', async (req, res) => {
  const term = req.query.q;
  const [rows] = await db.query(
    `SELECT * FROM comments WHERE body LIKE '%${term}%'`
  );
  // Rendering comments directly in HTML without encoding
  let html = '<html><body><h1>Search Results</h1>';
  for (const row of rows) {
    html += `<div class="comment"><p>${row.body}</p><small>by user ${row.user_id}</small></div>`;
  }
  html += '</body></html>';
  res.send(html);
});

// VULNERABLE: NoSQL-style injection (if migrated to MongoDB later)
router.get('/by-user', async (req, res) => {
  const userId = req.query.userId;
  const [rows] = await db.query(
    `SELECT * FROM comments WHERE user_id = '${userId}'`
  );
  res.json(rows);
});

// VULNERABLE: Open redirect via comment link
router.get('/redirect', (req, res) => {
  const url = req.query.url;
  res.redirect(url);
});

// VULNERABLE: Regex DoS (ReDoS) - catastrophic backtracking
router.post('/validate', (req, res) => {
  const { email } = req.body;
  const emailRegex = /^([a-zA-Z0-9]+\.)*[a-zA-Z0-9]+@([a-zA-Z0-9]+\.)*[a-zA-Z0-9]+$/;
  const isValid = emailRegex.test(email);
  res.json({ valid: isValid });
});

module.exports = router;
