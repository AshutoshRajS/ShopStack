import pool from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { productSchema, productPatchSchema } from '../validators/schemas.js';

export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10));
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit || '12', 10)));
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();
  const offset = (page - 1) * limit;

  const conditions = ['is_active = TRUE'];
  const params = [];
  if (search) { conditions.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  if (category) { conditions.push('category = ?'); params.push(category); }
  const where = conditions.join(' AND ');
  const [rows] = await pool.execute(
    `SELECT id, name, description, price, stock, category, image_url, created_at
     FROM products WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM products WHERE ${where}`, params);
  res.json({ success: true, products: rows, pagination: { page, limit, total: countRows[0].total } });
});

export const getProductById = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, description, price, stock, category, image_url FROM products WHERE id = ? AND is_active = TRUE',
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product: rows[0] });
});

export const createProduct = asyncHandler(async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  const { name, description = null, price, stock, category = null, image_url = null } = parsed.data;
  const [result] = await pool.execute(
    'INSERT INTO products (name, description, price, stock, category, image_url) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description, price, stock, category, image_url]
  );
  res.status(201).json({ success: true, message: 'Product created', productId: result.insertId });
});

export const replaceProduct = asyncHandler(async (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  const { name, description = null, price, stock, category = null, image_url = null } = parsed.data;
  const [result] = await pool.execute(
    'UPDATE products SET name=?, description=?, price=?, stock=?, category=?, image_url=? WHERE id=? AND is_active=TRUE',
    [name, description, price, stock, category, image_url, req.params.id]
  );
  const [rows] = await pool.execute('SELECT id FROM products WHERE id=? AND is_active=TRUE', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Product replaced', unchanged: result.affectedRows === 0 });
});

export const patchProduct = asyncHandler(async (req, res) => {
  const parsed = productPatchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  const fields = Object.keys(parsed.data);
  const values = fields.map((field) => parsed.data[field] ?? null);
  const [result] = await pool.execute(
    `UPDATE products SET ${fields.map((field) => `${field} = ?`).join(', ')} WHERE id = ? AND is_active = TRUE`,
    [...values, req.params.id]
  );
  const [rows] = await pool.execute('SELECT id FROM products WHERE id=? AND is_active=TRUE', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Product updated', unchanged: result.affectedRows === 0 });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const [result] = await pool.execute('UPDATE products SET is_active=FALSE WHERE id=? AND is_active=TRUE', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Product not found' });
  res.status(204).end();
});
