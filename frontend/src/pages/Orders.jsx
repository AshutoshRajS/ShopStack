import React,{ useEffect, useState } from 'react';
import api from '../api/client.js';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/orders/my-orders').then(({data}) => setOrders(data.orders)).catch(() => setError('Please sign in to view your orders.')); }, []);
  return <main className="container page"><span className="eyebrow">YOUR ACCOUNT</span><h1>Order history</h1>{error && <p className="error">{error}</p>}
    {!orders.length && !error && <p className="muted">No orders yet. Explore the products and place your first order.</p>}
    <div className="orders-list">{orders.map((o) => <article className="order-card" key={o.id}><div className="order-top"><strong>Order #{o.id}</strong><span className="status">{o.status}</span><strong>₹{Number(o.total_amount).toLocaleString('en-IN')}</strong></div><p className="muted">{new Date(o.created_at).toLocaleString()}</p>{o.items.map((item) => <div className="order-item" key={item.product_id}>{item.product_name} × {item.quantity}<span>₹{Number(item.unit_price).toLocaleString('en-IN')}</span></div>)}</article>)}</div>
  </main>;
}
