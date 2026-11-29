const crypto = require('crypto');

const fallbackSecret = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0
    ? process.env.JWT_SECRET.trim()
    : fallbackSecret;
}

module.exports = { getJwtSecret };
