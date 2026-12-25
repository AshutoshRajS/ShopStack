import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

const run = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in .env');
  }
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await pool.execute(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE name=VALUES(name), password_hash=VALUES(password_hash), role='admin'`,
    [ADMIN_NAME, ADMIN_EMAIL.toLowerCase(), hash]
  );
  console.log(`Admin account ready: ${ADMIN_EMAIL}`);
};
run().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => pool.end());
