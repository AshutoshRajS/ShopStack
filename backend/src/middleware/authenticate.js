import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import pool from '../config/db.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
      issuer: 'shopstack-api', audience: 'shopstack-client'
    });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired access token' });
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, role, is_active FROM users WHERE id = ? LIMIT 1',
    [payload.sub]
  );
  const user = rows[0];
  if (!user || !user.is_active) {
    return res.status(401).json({ success: false, message: 'User account unavailable' });
  }
  req.user = user;
  next();
});
