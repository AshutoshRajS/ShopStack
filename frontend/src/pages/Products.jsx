import React,{ useEffect, useState } from 'react';
import api from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState(() => JSON.parse(sessionStorage.getItem('shopstack_cart') || '[]'));
  const [error, setError] = useState('');
  const load = async () => {
    try { const { data } = await api.get('/products', { params: { search, limit: 50 } }); setProducts(data.products); setError(''); }
    catch { setError('Could not load products. Is the API running?'); }
  };
  useEffect(() => { load(); }, []);
  const add = async (product) => {
    const next = [...cart];
    const found = next.find((item) => item.productId === product.id);
    if (found) found.quantity += 1; else next.push({ productId: product.id, name: product.name, price: Number(product.price), quantity: 1 });
    setCart(next); sessionStorage.setItem('shopstack_cart', JSON.stringify(next));
  };
  const placeOrder = async () => {
    await api.post('/orders', { items: cart.map(({ productId, quantity }) => ({ productId, quantity })) });
    setCart([]); sessionStorage.removeItem('shopstack_cart'); await load();
    alert('Order placed successfully!');
  };
  return <main className="container">
    <section className="hero"><div><span className="eyebrow light">EVERYDAY ESSENTIALS</span><h1>Find your next<br/>favourite thing.</h1><p>Discover useful products, simple checkout, and a better way to shop.</p></div><div className="hero-art">✦<span>SHOP<br/>SMART</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">THE COLLECTION</span><h2>Popular products</h2></div><div className="search-cart"><input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()}/><button className="btn btn-outline" onClick={load}>Search</button><span className="cart-count">Cart: {cart.reduce((sum, item) => sum + item.quantity, 0)}</span></div></div>
    {error && <p className="error">{error}</p>}
    <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} onAdd={add}/>)}</div>
    {cart.length > 0 && <section className="cart-panel"><div><strong>{cart.length} product type(s) in cart</strong><p className="muted">Total is calculated securely by the server at checkout.</p></div><button className="btn btn-primary" onClick={placeOrder}>Place order</button></section>}
  </main>;
}
