const jwt = require('jsonwebtoken');

// VULNERABLE: Hardcoded secret key
const SECRET = 'my-super-secret-jwt-key-2024';

// VULNERABLE: JWT algorithm confusion - accepts 'none' algorithm
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1] || req.query.token;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    // VULNERABLE: algorithms not restricted, allows 'none' attack
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid token' });
  }
}

// VULNERABLE: Role check using user-controlled claim without validation
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({ error: 'Admin access required' });
}

// VULNERABLE: Session fixation - session ID from user input
function sessionAuth(req, res, next) {
  const sessionId = req.query.session_id || req.cookies.session_id;
  if (sessionId) {
    req.sessionId = sessionId;
    next();
  } else {
    res.status(401).json({ error: 'No session' });
  }
}

// VULNERABLE: Timing attack on API key comparison
function apiKeyAuth(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  const validKey = process.env.API_KEY || 'default-api-key-12345';

  // String comparison is vulnerable to timing attacks
  if (apiKey === validKey) {
    next();
  } else {
    res.status(401).json({ error: 'Invalid API key' });
  }
}

module.exports = { authenticate, requireAdmin, sessionAuth, apiKeyAuth };
