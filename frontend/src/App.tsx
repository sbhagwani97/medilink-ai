import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import BusinessRegistration from './pages/BusinessRegistration';
import CustomerRegistration from './pages/CustomerRegistration';
import LoginPage from './pages/LoginPage';
import PharmacistDashboard from './pages/PharmacistDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register/business" element={<BusinessRegistration />} />
        <Route path="/register/customer" element={<CustomerRegistration />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<PharmacistDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
