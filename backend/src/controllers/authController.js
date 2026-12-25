import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createAccessToken, createRefreshToken, hashToken, refreshExpiry } from '../utils/tokens.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';

const cookieName = () => process.env.COOKIE_NAME || 'shopstack_refresh';
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  expires: refreshExpiry()
});
const setRefreshCookie = (res, token) => res.cookie(cookieName(), token, cookieOptions());

export const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });

  const { name, email, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email.toLowerCase(), passwordHash, 'customer']
    );
    res.status(201).json({ success: true, message: 'Account created. Please log in.', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Email is already registered' });
    throw error;
  }
});

export const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
    [email.toLowerCase()]
  );
  const user = rows[0];
  if (!user || !user.is_active || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const refresh = createRefreshToken();
  await pool.execute(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [user.id, hashToken(refresh), refreshExpiry()]
  );
  setRefreshCookie(res, refresh);
  const accessToken = createAccessToken(user);
  res.json({
    success: true,
    accessToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const oldToken = req.cookies[cookieName()];
  if (!oldToken) return res.status(401).json({ success: false, message: 'Refresh token missing' });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT rt.id, rt.user_id, u.name, u.email, u.role, u.is_active
       FROM refresh_tokens rt JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = ? AND rt.revoked_at IS NULL AND rt.expires_at > NOW()
       FOR UPDATE`,
      [hashToken(oldToken)]
    );
    const user = rows[0];
    if (!user || !user.is_active) {
      await connection.rollback();
      res.clearCookie(cookieName(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth' });
      return res.status(401).json({ success: false, message: 'Refresh token invalid or expired' });
    }

    await connection.execute('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = ?', [user.id === undefined ? 0 : rows[0].id]);
    const nextRefresh = createRefreshToken();
    await connection.execute(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [user.user_id, hashToken(nextRefresh), refreshExpiry()]
    );
    await connection.commit();

    setRefreshCookie(res, nextRefresh);
    const accessToken = createAccessToken({ id: user.user_id, email: user.email, role: user.role });
    res.json({ success: true, accessToken, user: { id: user.user_id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies[cookieName()];
  if (token) {
    await pool.execute('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ? AND revoked_at IS NULL', [hashToken(token)]);
  }
  res.clearCookie(cookieName(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth' });
  res.json({ success: true, message: 'Logged out successfully' });
});

export const me = (req, res) => res.json({ success: true, user: req.user });
