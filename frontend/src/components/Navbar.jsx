import React from "react";
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, LogOut, User } from 'lucide-react';
import { useAuth } from '../state/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate('/login'); };
  return <header className="navbar">
    <Link className="brand" to="/"><ShoppingBag size={22}/> ShopStack</Link>
    <nav>
      <NavLink to="/">Products</NavLink>
      {user && <NavLink to="/orders">My orders</NavLink>}
      {user && ['admin','manager'].includes(user.role) && <NavLink to="/admin">Manage</NavLink>}
    </nav>
    <div className="nav-user">
      {user ? <><span className="user-chip"><User size={15}/> {user.name} · {user.role}</span><button className="btn btn-ghost btn-small" onClick={signOut}><LogOut size={15}/> Logout</button></>
        : <><Link to="/login">Login</Link><Link className="btn btn-primary btn-small" to="/register">Create account</Link></>}
    </div>
  </header>;
}
