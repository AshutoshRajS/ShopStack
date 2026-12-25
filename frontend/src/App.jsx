import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Products from './pages/Products.jsx';
import Auth from './pages/Auth.jsx';
import Orders from './pages/Orders.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  return <><Navbar/><Routes>
    <Route path="/" element={<Products/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route element={<ProtectedRoute/>}><Route path="/orders" element={<Orders/>}/></Route>
    <Route element={<ProtectedRoute roles={['admin','manager']}/>}><Route path="/admin" element={<Admin/>}/></Route>
    <Route path="*" element={<main className="container page"><h1>Page not found</h1></main>}/>
  </Routes><footer className="footer">© {new Date().getFullYear()} ShopStack · Built with React, Express & MySQL</footer></>;
}
