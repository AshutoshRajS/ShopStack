import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export const createAccessToken = (user) => jwt.sign(
  { sub: String(user.id), role: user.role, email: user.email },
  process.env.JWT_ACCESS_SECRET,
  { expiresIn: process.env.ACCESS_TOKEN_TTL || '15m', issuer: 'shopstack-api', audience: 'shopstack-client' }
);

export const createRefreshToken = () => crypto.randomBytes(48).toString('base64url');
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
export const refreshExpiry = () => new Date(Date.now() + Number(process.env.REFRESH_TOKEN_DAYS || 7) * 86400000);
