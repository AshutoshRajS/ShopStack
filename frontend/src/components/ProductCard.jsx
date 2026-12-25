import React from "react";
import { useState } from 'react';

export default function ProductCard({ product, onAdd }) {
  const [adding, setAdding] = useState(false);
  const add = async () => { setAdding(true); try { await onAdd(product); } finally { setAdding(false); } };
  return <article className="product-card">
    <div className="product-image">
      {product.image_url ? <img src={product.image_url} alt={product.name} /> : <span>🛍️</span>}
    </div>
    <div className="product-info">
      <span className="eyebrow">{product.category || 'General'}</span>
      <h3>{product.name}</h3>
      <p>{product.description || 'Quality product from ShopStack.'}</p>
      <div className="product-bottom"><strong>₹{Number(product.price).toLocaleString('en-IN')}</strong><span>{product.stock} in stock</span></div>
      <button className="btn btn-primary full" disabled={product.stock < 1 || adding} onClick={add}>{adding ? 'Adding…' : product.stock < 1 ? 'Out of stock' : 'Add to cart'}</button>
    </div>
  </article>;
}
