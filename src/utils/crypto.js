const crypto = require('crypto');

// VULNERABLE: Using ECB mode which leaks patterns in encrypted data
function encryptData(data, key) {
  const cipher = crypto.createCipheriv('aes-128-ecb', key, null);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// VULNERABLE: Hardcoded encryption key
const ENCRYPTION_KEY = '1234567890abcdef';

// VULNERABLE: Insecure random number generation
function generateToken() {
  return Math.random().toString(36).substring(2, 15);
}

// VULNERABLE: Weak password hashing (MD5, no salt)
function hashPassword(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

// VULNERABLE: Using SHA1 which is deprecated for security
function generateChecksum(data) {
  return crypto.createHash('sha1').update(data).digest('hex');
}

// VULNERABLE: Predictable IV
function encryptWithIV(data, key) {
  const iv = Buffer.alloc(16, 0); // All zeros IV
  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// VULNERABLE: Using DES which is cryptographically broken
function legacyEncrypt(data) {
  const key = Buffer.from('abcdefgh'); // 8-byte key for DES
  const cipher = crypto.createCipheriv('des-ecb', key, null);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

module.exports = {
  encryptData,
  ENCRYPTION_KEY,
  generateToken,
  hashPassword,
  generateChecksum,
  encryptWithIV,
  legacyEncrypt,
};
