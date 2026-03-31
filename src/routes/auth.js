const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-me';

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Placeholder auth check
  if (username === 'admin' && password === 'admin') {
    const token = jwt.sign({ user: username, role: 'admin' }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }

  res.status(401).json({ error: 'Invalid credentials' });
});

module.exports = router;