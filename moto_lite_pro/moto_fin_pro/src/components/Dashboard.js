import React, { useState, useEffect } from 'react';
import { usersApi, modelsApi, applicationsApi, loansApi, paymentsApi, alertsApi, investorsApi } from '../api/api';

const Dashboard = () => {
  const [stats, setStats] = useState({ users: 0, models: 0, applications: 0, loans: 0, payments: 0, alerts: 0, investors: 0 });
  const [users, setUsers] = useState([]);
  const [models, setModels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loans, setLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => { 
    fetchData(); 
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, modelsRes, appsRes, loansRes, paymentsRes, alertsRes, investorsRes] = await Promise.all([
        usersApi.getAll(),
        modelsApi.getAll(),
        applicationsApi.getAll(),
        loansApi.getAll(),
        paymentsApi.getAll(),
        alertsApi.getAll(),
        investorsApi.getAll()
      ]);
      setStats({
        users: usersRes.data.length,
        models: modelsRes.data.length,
        applications: appsRes.data.length,
        loans: loansRes.data.length,
        payments: paymentsRes.data.length,
        alerts: alertsRes.data.length,
        investors: investorsRes.data.length
      });
      setUsers(usersRes.data);
      setModels(modelsRes.data);
      setApplications(appsRes.data);
      setLoans(loansRes.data);
      setPayments(paymentsRes.data);
      setAlerts(alertsRes.data);
      setInvestors(investorsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', title: 'Overview', icon: 'bi-grid' },
    { id: 'users', title: 'Users', icon: 'bi-people', count: stats.users },
    { id: 'models', title: 'Motorcycles', icon: 'bi-bicycle', count: stats.models },
    { id: 'applications', title: 'Applications', icon: 'bi-file-earmark-text', count: stats.applications },
    { id: 'loans', title: 'Loans', icon: 'bi-cash-stack', count: stats.loans },
    { id: 'payments', title: 'Payments', icon: 'bi-credit-card', count: stats.payments },
    { id: 'investors', title: 'Investors', icon: 'bi-graph-up-arrow', count: stats.investors },
    { id: 'alerts', title: 'Alerts', icon: 'bi-bell', count: stats.alerts }
  ];

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'critical': return 'danger';
      default: return 'success';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'danger';
      case 'completed': return 'info';
      case 'active': return 'primary';
      case 'defaulted': return 'danger';
      default: return 'secondary';
    }
  };

  const renderTable = () => {
    switch(activeTab) {
      case 'users':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.user_id}>
                    <td>{u.user_id}</td>
                    <td>{u.full_name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone_number}</td>
                    <td><span className="badge bg-info">{u.role}</span></td>
                    <td><span className={`badge bg-${u.is_active ? 'success' : 'secondary'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'models':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Brand</th>
                  <th>Model</th>
                  <th>Price</th>
                  <th>Engine</th>
                  <th>Year</th>
                </tr>
              </thead>
              <tbody>
                {models.map(m => (
                  <tr key={m.model_id}>
                    <td>{m.model_id}</td>
                    <td>{m.brand}</td>
                    <td>{m.model_name}</td>
                    <td>${m.price?.toLocaleString()}</td>
                    <td>{m.engine_capacity}</td>
                    <td>{m.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'applications':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Model</th>
                  <th>Amount</th>
                  <th>Down Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(a => (
                  <tr key={a.application_id}>
                    <td>{a.application_id}</td>
                    <td>{a.user_id}</td>
                    <td>{a.model_id}</td>
                    <td>${a.loan_amount_requested?.toLocaleString()}</td>
                    <td>${a.down_payment?.toLocaleString()}</td>
                    <td><span className={`badge bg-${getStatusColor(a.status)}`}>{a.status}</span></td>
                    <td>{a.application_date ? new Date(a.application_date).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'loans':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Application</th>
                  <th>Amount</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loans.map(l => (
                  <tr key={l.loan_id}>
                    <td>{l.loan_id}</td>
                    <td>{l.application_id}</td>
                    <td>${l.total_amount?.toLocaleString()}</td>
                    <td>${l.amount_paid?.toLocaleString()}</td>
                    <td>${l.remaining_balance?.toLocaleString()}</td>
                    <td><span className={`badge bg-${getStatusColor(l.status)}`}>{l.status}</span></td>
                    <td>{l.disbursement_date ? new Date(l.disbursement_date).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'payments':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Loan</th>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.payment_id}>
                    <td>{p.payment_id}</td>
                    <td>{p.loan_id}</td>
                    <td>{p.user_id}</td>
                    <td>${p.amount?.toLocaleString()}</td>
                    <td><span className="badge bg-success">{p.payment_method}</span></td>
                    <td>{p.payment_date ? new Date(p.payment_date).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'investors':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Investor</th>
                  <th>Loan</th>
                  <th>Amount</th>
                  <th>Expected Return</th>
                </tr>
              </thead>
              <tbody>
                {investors.map(i => (
                  <tr key={i.funding_id}>
                    <td>{i.funding_id}</td>
                    <td>{i.investor_id}</td>
                    <td>{i.loan_id}</td>
                    <td>${i.amount_invested?.toLocaleString()}</td>
                    <td>${i.expected_return?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'alerts':
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Type</th>
                  <th>Message</th>
                  <th>Severity</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map(a => (
                  <tr key={a.alert_id}>
                    <td>{a.alert_id}</td>
                    <td>{a.user_id}</td>
                    <td><span className="badge bg-primary">{a.alert_type}</span></td>
                    <td>{a.message}</td>
                    <td><span className={`badge bg-${getSeverityColor(a.severity)}`}>{a.severity}</span></td>
                    <td>{a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
        <p className="text-muted">Loading dashboard...</p>
      </div>
    </div>
  );

  const statCards = [
    { title: 'Total Users', value: stats.users, icon: 'bi-people-fill', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', tab: 'users' },
    { title: 'Motorcycles', value: stats.models, icon: 'bi-bicycle', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', tab: 'models' },
    { title: 'Applications', value: stats.applications, icon: 'bi-file-earmark-text-fill', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', tab: 'applications' },
    { title: 'Active Loans', value: stats.loans, icon: 'bi-cash-stack', gradient: 'linear-gradient(135deg, #4facfe 0%, #43e97b 100%)', tab: 'loans' },
    { title: 'Payments', value: stats.payments, icon: 'bi-credit-card-fill', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', tab: 'payments' },
    { title: 'Investors', value: stats.investors, icon: 'bi-graph-up-arrow', gradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', tab: 'investors' },
    { title: 'Alerts', value: stats.alerts, icon: 'bi-bell-fill', gradient: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)', tab: 'alerts' }
  ];

  return (
    <div className="min-vh-100 bg-light">
      <div className="bg-dark text-white py-4">
        <div className="container-fluid px-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h2 className="fw-bold mb-1">
                <i className="bi bi-speedometer2 me-2"></i>
                Admin Dashboard
              </h2>
              <p className="mb-0 opacity-75">
                <i className="bi bi-calendar me-1"></i>
                {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                <span className="mx-2">|</span>
                <i className="bi bi-clock me-1"></i>
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-4 py-4">
        <div className="row g-4 mb-4">
          {statCards.map((stat, index) => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-2" key={index}>
              <div 
                className="card border-0 h-100 stat-card" 
                style={{ background: stat.gradient, cursor: 'pointer' }}
                onClick={() => setActiveTab(stat.tab)}
              >
                <div className="card-body text-white">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <p className="mb-1 small opacity-75">{stat.title}</p>
                      <h2 className="mb-0 fw-bold">{stat.value}</h2>
                    </div>
                    <div className="bg-white bg-opacity-25 p-2 rounded">
                      <i className={`bi ${stat.icon} fs-4`}></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0">
            <ul className="nav nav-pills card-header-pills">
              {tabs.map(tab => (
                <li className="nav-item" key={tab.id}>
                  <button 
                    className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <i className={`bi ${tab.icon} me-1`}></i>
                    {tab.title}
                    {tab.count !== undefined && <span className="badge bg-secondary ms-1">{tab.count}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-body">
            {activeTab === 'overview' ? (
              <div className="row g-4">
                <div className="col-12">
                  <h5 className="fw-bold mb-3"><i className="bi bi-grid me-2"></i>Quick Overview</h5>
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <div className="card bg-primary text-white">
                        <div className="card-body">
                          <h6>Total Revenue</h6>
                          <h3>${payments.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <div className="card bg-success text-white">
                        <div className="card-body">
                          <h6>Active Loans</h6>
                          <h3>{loans.filter(l => l.status === 'active').length}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <div className="card bg-warning text-dark">
                        <div className="card-body">
                          <h6>Pending Applications</h6>
                          <h3>{applications.filter(a => a.status === 'pending').length}</h3>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              renderTable()
            )}
          </div>
        </div>
      </div>

      <style>{`
        .stat-card {
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.2) !important;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
