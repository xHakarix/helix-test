const express = require('express');
const router = express.Router();
const db = require('../db');
const crypto = require('crypto');

// VULNERABLE: SQL Injection in payment lookup
router.get('/history', async (req, res) => {
  const userId = req.query.user_id;
  const [rows] = await db.query(
    `SELECT * FROM payments WHERE user_id = ${userId} ORDER BY created_at DESC`
  );
  res.json(rows);
});

// VULNERABLE: Mass assignment - user controls all fields including amount
router.post('/create', async (req, res) => {
  const payment = req.body;
  await db.query(
    `INSERT INTO payments SET ?`, payment
  );
  res.json({ message: 'Payment created', payment });
});

// VULNERABLE: IDOR - no authorization check, any user can view any receipt
router.get('/receipt/:id', async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM payments WHERE id = ?', [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// VULNERABLE: Weak cryptography for payment token
router.post('/generate-token', (req, res) => {
  const { cardNumber, expiry, cvv } = req.body;
  // MD5 is cryptographically broken
  const token = crypto.createHash('md5').update(cardNumber + expiry + cvv).digest('hex');
  res.json({ token });
});

// VULNERABLE: Sensitive data in URL (logged by servers, browsers, proxies)
router.get('/verify', async (req, res) => {
  const { card_number, cvv, expiry } = req.query;
  // Card details should never be in query params
  const isValid = card_number && card_number.length >= 13 && cvv && expiry;
  res.json({ valid: isValid });
});

// VULNERABLE: SQL injection in refund
router.post('/refund', async (req, res) => {
  const { paymentId, reason } = req.body;
  await db.query(
    `UPDATE payments SET status = 'refunded', refund_reason = '${reason}' WHERE id = '${paymentId}'`
  );
  res.json({ message: 'Refund processed' });
});

module.exports = router;
