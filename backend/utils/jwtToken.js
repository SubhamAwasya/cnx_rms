import jwt from 'jsonwebtoken';

/**
 * Sends JWT token in both HTTP-only cookie and Authorization header
 * @param {Object} user - Authenticated user object
 * @param {number} statusCode - HTTP status code
 * @param {Object} res - Express response object
 */
export const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();

  // Cookie configuration
  const expiresInDays = Number(process.env.COOKIE_EXPIRE) || 7;
  const cookieOptions = {
    expires: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    domain: process.env.COOKIE_DOMAIN || undefined
  };

  // Set token in both cookie and Authorization header
  res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .set('Authorization', `Bearer ${token}`)
    .json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        // Add other non-sensitive user fields as needed
      },
      token // Only included for clients that need direct access (e.g., mobile apps)
    });
};