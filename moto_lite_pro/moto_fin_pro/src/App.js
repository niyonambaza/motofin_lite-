import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
// eslint-disable-next-line no-unused-vars
import Home from './components/Home';
// eslint-disable-next-line no-unused-vars
import PublicHome from './components/PublicHome';
import Users from './components/Users';
import Models from './components/Models';
import Applications from './components/Applications';
import Loans from './components/Loans';
import Payments from './components/Payments';
import Investors from './components/Investors';
import Alerts from './components/Alerts';
import SmsLogs from './components/SmsLogs';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div className="d-flex justify-content-center align-items-center min-vh-100"><div className="spinner-border text-primary"></div></div>;
  }

  return (
    <Router>
      <div className="App">
        {isAuthenticated && <Navbar onLogout={handleLogout} />}
        <div className="content">
          <Routes>
            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <PublicHome />} />
            <Route path="/login" element={!isAuthenticated ? <Login setAuth={setIsAuthenticated} /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!isAuthenticated ? <Register setAuth={setIsAuthenticated} /> : <Navigate to="/dashboard" />} />
            <Route path="/home" element={isAuthenticated ? <PublicHome /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/users" element={isAuthenticated ? <Users /> : <Navigate to="/login" />} />
            <Route path="/models" element={isAuthenticated ? <Models /> : <Navigate to="/login" />} />
            <Route path="/applications" element={isAuthenticated ? <Applications /> : <Navigate to="/login" />} />
            <Route path="/loans" element={isAuthenticated ? <Loans /> : <Navigate to="/login" />} />
            <Route path="/payments" element={isAuthenticated ? <Payments /> : <Navigate to="/login" />} />
            <Route path="/investors" element={isAuthenticated ? <Investors /> : <Navigate to="/login" />} />
            <Route path="/alerts" element={isAuthenticated ? <Alerts /> : <Navigate to="/login" />} />
            <Route path="/sms" element={isAuthenticated ? <SmsLogs /> : <Navigate to="/login" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
