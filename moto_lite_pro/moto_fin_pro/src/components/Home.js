import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usersApi, modelsApi, applicationsApi, loansApi, paymentsApi, alertsApi } from '../api/api';

const Home = () => {
  const [stats, setStats] = useState({
    users: 0,
    models: 0,
    applications: 0,
    loans: 0,
    payments: 0,
    alerts: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, modelsRes, appsRes, loansRes, paymentsRes, alertsRes] = await Promise.all([
        usersApi.getAll(),
        modelsApi.getAll(),
        applicationsApi.getAll(),
        loansApi.getAll(),
        paymentsApi.getAll(),
        alertsApi.getAll()
      ]);
      setStats({
        users: usersRes.data.length,
        models: modelsRes.data.length,
        applications: appsRes.data.length,
        loans: loansRes.data.length,
        payments: paymentsRes.data.length,
        alerts: alertsRes.data.length
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const features = [
    {
      title: 'Users',
      description: 'Manage customer accounts, view profiles, and track user activity',
      icon: 'bi-people-fill',
      color: 'primary',
      link: '/users',
      count: stats.users
    },
    {
      title: 'Motorcycles',
      description: 'Add and manage motorcycle models with pricing and specifications',
      icon: 'bi-bicycle',
      color: 'success',
      link: '/models',
      count: stats.models
    },
    {
      title: 'Applications',
      description: 'Process loan applications from initial submission to approval',
      icon: 'bi-file-earmark-text-fill',
      color: 'info',
      link: '/applications',
      count: stats.applications
    },
    {
      title: 'Loans',
      description: 'Track active loans, payments, and loan status updates',
      icon: 'bi-cash-stack',
      color: 'warning',
      link: '/loans',
      count: stats.loans
    },
    {
      title: 'Payments',
      description: 'Record and manage all payment transactions',
      icon: 'bi-credit-card',
      color: 'success',
      link: '/payments',
      count: stats.payments
    },
    {
      title: 'Alerts',
      description: 'Monitor system alerts and notifications',
      icon: 'bi-bell-fill',
      color: 'danger',
      link: '/alerts',
      count: stats.alerts
    }
  ];

  return (
    <div className="container-fluid py-4">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-dark">
          <i className="bi bi-motorcycle me-3 text-primary"></i>
          MotoFin Lite – Motorcycle Financing &amp; Rider Management System
        </h1>
        <p className="lead text-muted">Motorcycle Financing Management System</p>
      </div>

      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-sm bg-primary text-white">
            <div className="card-body py-5">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h2 className="fw-bold mb-3">Welcome to MotoFin Lite</h2>
                  <p className="mb-0 fs-5">Manage your motorcycle financing business efficiently with our comprehensive system.</p>
                </div>
                <div className="col-md-4 text-md-end">
                  <Link to="/help" className="btn btn-light btn-lg">
                    <i className="bi bi-question-circle me-2"></i>
                    Get Help
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h4 className="mb-4 fw-bold text-dark">
        <i className="bi bi-grid me-2"></i>
        Quick Access
      </h4>

      <div className="row mb-5">
        {features.map((feature, index) => (
          <div className="col-md-4 mb-4" key={index}>
            <Link to={feature.link} className="text-decoration-none">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className={`bg-${feature.color} bg-opacity-10 p-3 rounded-circle`}>
                      <i className={`bi ${feature.icon} fs-4 text-${feature.color}`}></i>
                    </div>
                    <span className="badge bg-secondary fs-6">{feature.count}</span>
                  </div>
                  <h5 className="fw-bold text-dark">{feature.title}</h5>
                  <p className="text-muted small mb-0">{feature.description}</p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0">
              <h5 className="mb-0">
                <i className="bi bi-graph-up me-2 text-success"></i>
                System Overview
              </h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-4">
                  <h3 className="fw-bold text-primary">{stats.users}</h3>
                  <small className="text-muted">Users</small>
                </div>
                <div className="col-4">
                  <h3 className="fw-bold text-success">{stats.loans}</h3>
                  <small className="text-muted">Active Loans</small>
                </div>
                <div className="col-4">
                  <h3 className="fw-bold text-info">{stats.payments}</h3>
                  <small className="text-muted">Payments</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0">
              <h5 className="mb-0">
                <i className="bi bi-lightning me-2 text-warning"></i>
                Quick Actions
              </h5>
            </div>
            <div className="card-body">
              <div className="d-flex flex-wrap gap-2">
                <Link to="/applications" className="btn btn-outline-primary btn-sm">
                  <i className="bi bi-plus-lg me-1"></i> New Application
                </Link>
                <Link to="/loans" className="btn btn-outline-success btn-sm">
                  <i className="bi bi-plus-lg me-1"></i> New Loan
                </Link>
                <Link to="/payments" className="btn btn-outline-info btn-sm">
                  <i className="bi bi-plus-lg me-1"></i> Record Payment
                </Link>
                <Link to="/reports" className="btn btn-outline-warning btn-sm">
                  <i className="bi bi-file-text me-1"></i> View Reports
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mt-4">
        <div className="card-body py-3">
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted">Need assistance?</span>
            <Link to="/help" className="btn btn-sm btn-outline-secondary">
              <i className="bi bi-book me-1"></i> Read Documentation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
