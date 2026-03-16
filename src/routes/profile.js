const express = require('express');
const router = express.Router();
const db = require('../db');

// VULNERABLE: Reflected XSS - user input rendered in HTML response
router.get('/view', async (req, res) => {
  const username = req.query.user;
  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);

  if (rows.length === 0) {
    return res.send(`<html><body><h1>User not found: ${username}</h1></body></html>`);
  }

  const user = rows[0];
  res.send(`
    <html>
      <body>
        <h1>Profile: ${user.name}</h1>
        <p>Bio: ${user.bio}</p>
        <p>Website: <a href="${user.website}">${user.website}</a></p>
      </body>
    </html>
  `);
});

// VULNERABLE: Stored XSS - bio field rendered without sanitization
router.post('/update', async (req, res) => {
  const { userId, bio, website } = req.body;
  await db.query(
    `UPDATE users SET bio = '${bio}', website = '${website}' WHERE id = ${userId}`
  );
  res.json({ message: 'Profile updated' });
});

module.exports = router;
