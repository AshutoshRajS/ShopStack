import React from "react";
import { useEffect, useState } from 'react';
import api from '../api/client.js';

const empty = { name: '', description: '', price: '', stock: '', category: '', image_url: '' };
export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const load = async () => {
    const [p, o] = await Promise.all([api.get('/products', { params: { limit: 50 } }), api.get('/orders')]);
    setProducts(p.data.products); setOrders(o.data.orders);
  };
  useEffect(() => { load().catch(() => setMessage('Unable to load management data. Check your role and API.')); }, []);
  const submit = async (e) => {
    e.preventDefault(); setMessage('');
    const body = { ...form, price: Number(form.price), stock: Number(form.stock), description: form.description || null, category: form.category || null, image_url: form.image_url || null };
    try {
      if (editing) await api.put(`/products/${editing}`, body); else await api.post('/products', body);
      setForm(empty); setEditing(null); setMessage('Product saved.'); await load();
    } catch (err) { setMessage(err.response?.data?.message || 'Could not save product.'); }
  };
  const edit = (p) => { setEditing(p.id); setForm({ name:p.name, description:p.description || '', price:p.price, stock:p.stock, category:p.category || '', image_url:p.image_url || '' }); };
  const remove = async (id) => { if (!confirm('Deactivate this product?')) return; try { await api.delete(`/products/${id}`); await load(); } catch { setMessage('Delete failed. Admin role is required.'); } };
  const status = async (id, value) => { try { await api.patch(`/orders/${id}/status`, { status:value }); await load(); } catch { setMessage('Could not update order status.'); } };
  return <main className="container page"><span className="eyebrow">STAFF WORKSPACE</span><h1>Store management</h1>{message && <p className="notice">{message}</p>}
    <section className="admin-grid"><form className="panel" onSubmit={submit}><h2>{editing ? 'Edit product' : 'Add product'}</h2>
      {['name','description','price','stock','category','image_url'].map((key) => <label key={key}>{key.replace('_',' ')}{key === 'description' ? <textarea value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})}/> : <input required={['name','price','stock'].includes(key)} type={['price','stock'].includes(key)?'number':'text'} min={['price','stock'].includes(key)?'0':undefined} step={key==='price'?'0.01':undefined} value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})}/>}</label>)}
      <button className="btn btn-primary full">{editing ? 'Save changes' : 'Create product'}</button>{editing && <button type="button" className="btn btn-outline full" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel edit</button>}
    </form><section className="panel"><h2>Products</h2><div className="admin-list">{products.map((p)=><div className="admin-row" key={p.id}><div><strong>{p.name}</strong><small>₹{p.price} · stock {p.stock}</small></div><div><button className="text-btn" onClick={()=>edit(p)}>Edit</button><button className="text-btn danger-text" onClick={()=>remove(p.id)}>Delete</button></div></div>)}</div></section></section>
    <section className="panel order-management"><h2>Orders</h2>{orders.map((o)=><div className="admin-row" key={o.id}><div><strong>#{o.id} · {o.customer_name}</strong><small>₹{o.total_amount} · {o.status}</small></div><select value={o.status} onChange={(e)=>status(o.id,e.target.value)}>{['pending','processing','shipped','delivered','cancelled'].map(s=><option key={s}>{s}</option>)}</select></div>)}</section>
  </main>;
}
