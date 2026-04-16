import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = ({ onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const isActive = (path) => location.pathname === path ? 'active' : '';

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/dashboard">
          <i className="bi bi-motorcycle me-2"></i>
          MotoFin Lite
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/dashboard')}`} to="/dashboard">
                <i className="bi bi-speedometer2 me-1"></i> Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/users')}`} to="/users">
                <i className="bi bi-people me-1"></i> Users
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/models')}`} to="/models">
                <i className="bi bi-bicycle me-1"></i> Motorcycles
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/applications')}`} to="/applications">
                <i className="bi bi-file-earmark-text me-1"></i> Applications
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/loans')}`} to="/loans">
                <i className="bi bi-cash-stack me-1"></i> Loans
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/payments')}`} to="/payments">
                <i className="bi bi-credit-card me-1"></i> Payments
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/investors')}`} to="/investors">
                <i className="bi bi-graph-up-arrow me-1"></i> Investors
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/alerts')}`} to="/alerts">
                <i className="bi bi-bell me-1"></i> Alerts
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/sms')}`} to="/sms">
                <i className="bi bi-chat-dots me-1"></i> SMS Logs
              </Link>
            </li>
          </ul>
          <div className="d-flex align-items-center">
            <span className="text-white me-3">
              <i className="bi bi-person-circle me-1"></i>
              {user.full_name || 'User'}
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
