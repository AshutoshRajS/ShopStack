import React from "react";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (isLogin) { await login({ email: form.email, password: form.password }); navigate('/'); }
      else { await register(form); navigate('/login', { state: { message: 'Account created. Please log in.' } }); }
    } catch (err) { setError(err.response?.data?.message || 'Request failed. Check your details and try again.'); }
    finally { setBusy(false); }
  };
  return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}>
    <span className="eyebrow">SHOPSTACK ACCOUNT</span><h1>{isLogin ? 'Welcome back' : 'Create account'}</h1><p className="muted">{isLogin ? 'Sign in to continue shopping.' : 'Join ShopStack. New accounts are created with the customer role.'}</p>
    {error && <div className="alert">{error}</div>}
    {!isLogin && <label>Full name<input name="name" value={form.name} onChange={change} minLength="2" maxLength="100" required/></label>}
    <label>Email address<input type="email" name="email" value={form.email} onChange={change} autoComplete="email" required/></label>
    <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="8" maxLength="72" autoComplete={isLogin ? 'current-password' : 'new-password'} required/></label>
    <button className="btn btn-primary full" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}</button>
    <p className="auth-switch">{isLogin ? "Don't have an account?" : 'Already registered?'} <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create one' : 'Sign in'}</Link></p>
  </form></main>;
}
