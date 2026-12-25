import pool from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { orderSchema } from '../validators/schemas.js';

export const createOrder = asyncHandler(async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, errors: parsed.error.flatten() });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let total = 0;
    const validatedItems = [];

    for (const item of parsed.data.items) {
      const [rows] = await connection.execute(
        'SELECT id, name, price, stock FROM products WHERE id=? AND is_active=TRUE FOR UPDATE',
        [item.productId]
      );
      const product = rows[0];
      if (!product) {
        const error = new Error(`Product ${item.productId} not found`);
        error.status = 400;
        throw error;
      }
      if (product.stock < item.quantity) {
        const error = new Error(`Insufficient stock for ${product.name}`);
        error.status = 409;
        throw error;
      }
      const unitPrice = Number(product.price);
      total += unitPrice * item.quantity;
      validatedItems.push({ ...item, productName: product.name, unitPrice });
    }

    const [orderResult] = await connection.execute(
      'INSERT INTO orders (user_id, total_amount) VALUES (?, ?)',
      [req.user.id, total.toFixed(2)]
    );
    for (const item of validatedItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)',
        [orderResult.insertId, item.productId, item.productName, item.quantity, item.unitPrice]
      );
      await connection.execute('UPDATE products SET stock=stock-? WHERE id=?', [item.quantity, item.productId]);
    }
    await connection.commit();
    res.status(201).json({ success: true, message: 'Order placed', orderId: orderResult.insertId, totalAmount: Number(total.toFixed(2)) });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const [orders] = await pool.execute(
    'SELECT id, total_amount, status, created_at FROM orders WHERE user_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  for (const order of orders) {
    const [items] = await pool.execute(
      'SELECT product_id, product_name, quantity, unit_price FROM order_items WHERE order_id=?',
      [order.id]
    );
    order.items = items;
  }
  res.json({ success: true, orders });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const [orders] = await pool.execute(
    `SELECT o.id, o.user_id, u.name AS customer_name, o.total_amount, o.status, o.created_at
     FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC`
  );
  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const status = req.body.status;
  if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid order status' });
  const [result] = await pool.execute('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
  if (!result.affectedRows) {
    const [rows] = await pool.execute('SELECT id FROM orders WHERE id=?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Order not found' });
  }
  res.json({ success: true, message: 'Order status updated' });
});
