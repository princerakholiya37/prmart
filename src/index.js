import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import './index.css'
import Home from './components/user/Home';
import Profile from './pages/Profile';
import DriverHome from './components/Driver/Home';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <>
     <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/user" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/driver" element={<DriverHome />} />
        <Route path="/admin" element={<h1>Admin Panel</h1>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </>
);

