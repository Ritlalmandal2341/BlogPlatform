const jwt = require('jsonwebtoken');

/**
 * Generate a JWT for the given user ID.
 * @param {string} userId - The user's MongoDB ObjectId
 * @returns {string} Signed JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Set JWT as an httpOnly cookie on the response.
 * @param {object} res - Express response object
 * @param {string} token - JWT token string
 */
const setTokenCookie = (res, token) => {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };

  res.cookie('token', token, options);
};

module.exports = { generateToken, setTokenCookie };
