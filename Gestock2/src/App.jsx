import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import React from "react";
import ReactDOM from 'react-dom/client';
import Dashboard from "./pages/Dashboard";
import Vente from "./pages/Vente";
import RecuVente from "./RecuVente";


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={ <Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vente" element={<Vente />} />
        <Route path="/RecuVente" element={<RecuVente />} />

      
      </Routes>
      </Router>
  );
}
