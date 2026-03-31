import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <>
     <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/user" element={<h1>User Dashboard</h1>} />
        <Route path="/driver" element={<h1>Driver Dashboard</h1>} />
        <Route path="/admin" element={<h1>Admin Panel</h1>} />
      </Routes>
    </BrowserRouter>
  </>
);

