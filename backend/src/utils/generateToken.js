import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT containing user ID and role.
 */
export function generateToken(user) {
  const secret = process.env.JWT_SECRET || 'dev_fallback_secret_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    secret,
    { expiresIn }
  );
}
