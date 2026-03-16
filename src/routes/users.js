const express = require('express');
const router = express.Router();
const db = require('../db');
const { hashPassword } = require('../utils/crypto');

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

// VULNERABLE: SQL Injection in user registration
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  // VULNERABLE: Weak password hashing (MD5)
  const hashedPassword = hashPassword(password);

  // VULNERABLE: SQL Injection
  await db.query(
    `INSERT INTO users (username, email, password) VALUES ('${username}', '${email}', '${hashedPassword}')`
  );
  res.json({ message: 'User registered' });
});

// VULNERABLE: SQL injection + password returned in response
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = hashPassword(password);
  const [rows] = await db.query(
    `SELECT * FROM users WHERE email = '${email}' AND password = '${hashedPassword}'`
  );
  if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
  // VULNERABLE: Returning full user object including password hash
  res.json({ user: rows[0] });
});

// VULNERABLE: No rate limiting on password reset
router.post('/reset-password', async (req, res) => {
  const { email, newPassword } = req.body;
  const hashedPassword = hashPassword(newPassword);
  // VULNERABLE: No verification of old password or reset token
  await db.query(
    `UPDATE users SET password = '${hashedPassword}' WHERE email = '${email}'`
  );
  res.json({ message: 'Password updated' });
});

// VULNERABLE: User enumeration
router.get('/check-email', async (req, res) => {
  const { email } = req.query;
  const [rows] = await db.query(`SELECT id FROM users WHERE email = '${email}'`);
  res.json({ exists: rows.length > 0 });
});

module.exports = router;
