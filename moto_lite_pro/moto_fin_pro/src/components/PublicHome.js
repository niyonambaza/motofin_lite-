import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usersApi, modelsApi, applicationsApi, loansApi, paymentsApi, alertsApi } from '../api/api';

const PublicHome = () => {
  const [stats, setStats] = useState({ users: 0, models: 0, applications: 0, loans: 0, payments: 0, alerts: 0 });
  const [showHelpModal, setShowHelpModal] = useState(null);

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
    { title: 'Motorcycle Financing', description: 'Easy financing solutions for motorcycles', icon: 'bi-bicycle', color: 'primary' },
    { title: 'Quick Applications', description: 'Fast and simple loan application process', icon: 'bi-lightning', color: 'success' },
    { title: 'Secure Payments', description: 'Multiple secure payment options', icon: 'bi-shield-check', color: 'info' },
    { title: 'Real-time Reports', description: 'Track all activities with detailed reports', icon: 'bi-graph-up', color: 'warning' }
  ];

  const quickAccess = [
    { title: 'Users', description: 'Manage customer accounts', icon: 'bi-people-fill', color: 'primary', link: '/users', count: stats.users },
    { title: 'Motorcycles', description: 'Motorcycle models', icon: 'bi-bicycle', color: 'success', link: '/models', count: stats.models },
    { title: 'Applications', description: 'Loan applications', icon: 'bi-file-earmark-text-fill', color: 'info', link: '/applications', count: stats.applications },
    { title: 'Loans', description: 'Active loans', icon: 'bi-cash-stack', color: 'warning', link: '/loans', count: stats.loans },
    { title: 'Payments', description: 'Payment records', icon: 'bi-credit-card', color: 'success', link: '/payments', count: stats.payments },
    { title: 'Alerts', description: 'System alerts', icon: 'bi-bell-fill', color: 'danger', link: '/alerts', count: stats.alerts }
  ];

  const helpTopics = [
    { id: 'getting-started', title: 'Getting Started', icon: 'bi-rocket', color: 'primary' },
    { id: 'users', title: 'Users', icon: 'bi-people', color: 'info' },
    { id: 'motorcycles', title: 'Motorcycles', icon: 'bi-bicycle', color: 'success' },
    { id: 'applications', title: 'Applications', icon: 'bi-file-earmark-text', color: 'warning' },
    { id: 'loans', title: 'Loans', icon: 'bi-cash-stack', color: 'success' },
    { id: 'payments', title: 'Payments', icon: 'bi-credit-card', color: 'info' }
  ];

  const helpContent = {
    'getting-started': [
      { q: 'How do I log in?', a: 'Use your email and password on the login page.' },
      { q: 'What is MotoFin Lite?', a: 'MotoFin Lite is a motorcycle financing management system.' },
      { q: 'What repayment options are available?', a: 'Daily, weekly, and monthly payment plans.' }
    ],
    'users': [
      { q: 'How do I add a new user?', a: 'Go to Users page and click Add User button.' },
      { q: 'Can I edit user information?', a: 'Yes, click the Edit button next to any user.' }
    ],
    'motorcycles': [
      { q: 'How do I add motorcycle models?', a: 'Go to Motorcycles page and click Add Model.' },
      { q: 'Can I update prices?', a: 'Yes, click Edit on any motorcycle model.' }
    ],
    'applications': [
      { q: 'How do I create a loan application?', a: 'Go to Applications, click New Application, fill the form.' },
      { q: 'What are the statuses?', a: 'Pending, Approved, Rejected, Disbursed, Completed.' }
    ],
    'loans': [
      { q: 'How do I create a new loan?', a: 'Go to Loans page and click Create New Loan.' },
      { q: 'What loan statuses are available?', a: 'Active, Completed, Defaulted, Restructured, Paused.' }
    ],
    'payments': [
      { q: 'How do I record a payment?', a: 'Go to Payments page and click Add Payment.' },
      { q: 'What payment methods are supported?', a: 'Cash, Bank Transfer, Mobile Money, Cheque.' }
    ]
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            <i className="bi bi-motorcycle me-2"></i>
            MotoFin Lite
          </Link>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-light" onClick={() => setShowHelpModal('help')}>
              <i className="bi bi-info-circle me-1"></i> How System Works
            </button>
            <Link to="/login" className="btn btn-outline-light">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </div>
        </div>
      </nav>

      <div className="hero-section bg-dark text-white py-5">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">
                <i className="bi bi-motorcycle me-3"></i>
                MotoFin Lite
              </h1>
              <p className="lead mb-4">Motorcycle Financing & Rider Management System</p>
              <p className="text-light mb-4">Get easy financing for your dream motorcycle. Quick approvals, flexible payment plans.</p>
              <div className="d-flex gap-3">
                <Link to="/register" className="btn btn-primary btn-lg">
                  <i className="bi bi-person-plus me-2"></i>Get Started
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">
                  <i className="bi bi-box-arrow-in-right me-2"></i>Sign In
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-center mt-4 mt-lg-0">
              <i className="bi bi-motorcycle display-1 text-primary"></i>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-5">
        <h2 className="text-center mb-5 fw-bold text-dark">Our Features</h2>
        <div className="row g-4">
          {features.map((feature, index) => (
            <div className="col-md-6 col-lg-3" key={index}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body text-center p-4">
                  <div className={`bg-${feature.color} bg-opacity-10 p-3 rounded-circle d-inline-block mb-3`}>
                    <i className={`bi ${feature.icon} fs-2 text-${feature.color}`}></i>
                  </div>
                  <h5 className="fw-bold text-dark">{feature.title}</h5>
                  <p className="text-muted mb-0">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white py-5">
        <div className="container">
          <h2 className="text-center mb-4 fw-bold text-dark">
            <i className="bi bi-grid me-2"></i>Quick Access
          </h2>
          <p className="text-center text-muted mb-4">Sign in to access all features</p>
          <div className="row g-4 justify-content-center">
            {quickAccess.map((item, index) => (
              <div className="col-md-4 col-lg-3" key={index}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body text-center">
                    <div className={`bg-${item.color} bg-opacity-10 p-3 rounded-circle d-inline-block mb-3`}>
                      <i className={`bi ${item.icon} fs-3 text-${item.color}`}></i>
                    </div>
                    <h5 className="fw-bold text-dark">{item.title}</h5>
                    <p className="text-muted small mb-2">{item.description}</p>
                    <span className="badge bg-secondary">{item.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/login" className="btn btn-primary btn-lg">
              <i className="bi bi-box-arrow-in-right me-2"></i>Sign In to Continue
            </Link>
          </div>
        </div>
      </div>

      <div className="container py-5">
        <h2 className="text-center mb-4 fw-bold text-dark">
          <i className="bi bi-question-circle me-2"></i>Help & Support
        </h2>
        <div className="row g-4 justify-content-center">
          {helpTopics.map((topic) => (
            <div className="col-md-4 col-lg-2" key={topic.id}>
              <div 
                className="card border-0 shadow-sm h-100 text-center"
                style={{ cursor: 'pointer' }}
                onClick={() => setShowHelpModal(topic.id)}
              >
                <div className="card-body">
                  <div className={`bg-${topic.color} bg-opacity-10 p-3 rounded-circle d-inline-block mb-2`}>
                    <i className={`bi ${topic.icon} fs-4 text-${topic.color}`}></i>
                  </div>
                  <h6 className="fw-bold text-dark">{topic.title}</h6>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark text-white pt-5 pb-4">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <h5 className="fw-bold mb-3"><i className="bi bi-motorcycle me-2"></i>MotoFin Lite</h5>
              <p className="text-light small">Motorcycle Financing & Rider Management System. Quick approvals, flexible payment plans, and excellent customer service.</p>
              <div className="d-flex gap-3">
                <button className="btn btn-link text-white p-0" type="button"><i className="bi bi-facebook fs-5"></i></button>
                <button className="btn btn-link text-white p-0" type="button"><i className="bi bi-twitter fs-5"></i></button>
                <button className="btn btn-link text-white p-0" type="button"><i className="bi bi-instagram fs-5"></i></button>
                <button className="btn btn-link text-white p-0" type="button"><i className="bi bi-linkedin fs-5"></i></button>
              </div>
            </div>
            <div className="col-lg-2 col-md-4">
              <h6 className="fw-bold mb-3">Quick Links</h6>
              <ul className="list-unstyled mb-0">
                <li className="mb-2"><Link to="/login" className="text-light text-decoration-none small">Sign In</Link></li>
                <li className="mb-2"><Link to="/register" className="text-light text-decoration-none small">Register</Link></li>
                <li className="mb-2"><button className="text-light text-decoration-none small btn btn-link p-0" onClick={() => setShowHelpModal('help')}>How System Works</button></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-4">
              <h6 className="fw-bold mb-3">Features</h6>
              <ul className="list-unstyled mb-0">
                <li className="mb-2"><span className="text-light small">Motorcycle Financing</span></li>
                <li className="mb-2"><span className="text-light small">Loan Applications</span></li>
                <li className="mb-2"><span className="text-light small">Payment Tracking</span></li>
                <li className="mb-0"><span className="text-light small">Reports & Analytics</span></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-4">
              <h6 className="fw-bold mb-3">Contact Us</h6>
              <ul className="list-unstyled mb-0">
                <li className="mb-2 small"><i className="bi bi-envelope me-2"></i>moto-fin-lite@gmail.com</li>
                <li className="mb-2 small"><i className="bi bi-phone me-2"></i>+250793276363</li>
                <li className="mb-0 small"><i className="bi bi-geo-alt me-2"></i>Kigali, Rwanda</li>
              </ul>
            </div>
          </div>
          <hr className="my-4 border-light" />
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="text-light small mb-0">&copy; 2024 MotoFin Lite. All rights reserved.</p>
            </div>
            <div className="col-md-6 text-md-end">
              <button className="btn btn-link text-light text-decoration-none small me-3" type="button">Privacy Policy</button>
              <button className="btn btn-link text-light text-decoration-none small me-3" type="button">Terms of Service</button>
              <button className="btn btn-link text-light text-decoration-none small" type="button">Cookies</button>
            </div>
          </div>
        </div>
      </div>

      {showHelpModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowHelpModal(null)}>
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-info-circle me-2"></i>
                  {showHelpModal === 'help' ? 'How System Works' : helpTopics.find(t => t.id === showHelpModal)?.title}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowHelpModal(null)}></button>
              </div>
              <div className="modal-body">
                {showHelpModal === 'help' ? (
                  <div className="text-center py-3">
                    <i className="bi bi-headset fs-1 text-primary mb-3"></i>
                    <h5>Contact Support</h5>
                    <p className="text-muted">moto-fin-lite@gmail.com</p>
                    <p className="text-muted">+250793276363</p>
                  </div>
                ) : (
                  <div>
                    {helpContent[showHelpModal]?.map((item, index) => (
                      <div key={index} className="mb-3 p-3 bg-light rounded">
                        <h6 className="text-primary fw-bold mb-2"><i className="bi bi-question-circle-fill me-2"></i>{item.q}</h6>
                        <p className="text-muted mb-0">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowHelpModal(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicHome;
