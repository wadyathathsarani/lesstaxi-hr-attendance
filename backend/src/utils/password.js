const crypto = require('crypto');

const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghjkmnpqrstuvwxyz';
const DIGITS = '23456789';
const SPECIAL = '!@#$%&*';
const ALL_CHARS = UPPERCASE + LOWERCASE + DIGITS + SPECIAL;

const pickRandomChar = (charset) => charset[crypto.randomInt(0, charset.length)];

/**
 * Generates a cryptographically strong temporary password that satisfies
 * all password policy requirements (uppercase, lowercase, digit, special char).
 */
const generateTemporaryPassword = (length = 12) => {
  const safeLength = Math.max(length, 8);
  const chars = [
    pickRandomChar(UPPERCASE),
    pickRandomChar(LOWERCASE),
    pickRandomChar(DIGITS),
    pickRandomChar(SPECIAL),
  ];

  for (let i = chars.length; i < safeLength; i += 1) {
    chars.push(pickRandomChar(ALL_CHARS));
  }

  // Fisher-Yates shuffle with crypto.randomInt
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
};

module.exports = {
  generateTemporaryPassword,
};
