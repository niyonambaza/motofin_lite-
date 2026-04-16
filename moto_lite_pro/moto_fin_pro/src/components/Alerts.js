import React, { useState, useEffect } from 'react';
import { alertsApi, usersApi, loansApi } from '../api/api';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ user_id: '', loan_id: '', alert_type: '', severity: '', message: '' });
  const [error, setError] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [alertRes, userRes, loanRes] = await Promise.all([alertsApi.getAll(), usersApi.getAll(), loansApi.getAll()]);
      setAlerts(alertRes.data);
      setUsers(userRes.data);
      setLoans(loanRes.data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, user_id: parseInt(form.user_id), loan_id: form.loan_id ? parseInt(form.loan_id) : null };
      await alertsApi.create(payload);
      setForm({ user_id: '', loan_id: '', alert_type: '', severity: '', message: '' });
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this alert?')) return;
    try {
      await alertsApi.delete(id);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const getUserName = (id) => users.find(u => u.user_id === id)?.full_name || id;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-bell me-2 text-danger"></i>
        System Alerts
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">Create New Alert</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">User</label>
              <select className="form-select" value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} required>
                <option value="">Select User</option>
                {users.map(u => <option key={u.user_id} value={u.user_id}>{u.full_name}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Loan (Optional)</label>
              <select className="form-select" value={form.loan_id} onChange={e => setForm({...form, loan_id: e.target.value})}>
                <option value="">Select Loan</option>
                {loans.map(l => <option key={l.loan_id} value={l.loan_id}>Loan #{l.loan_id}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Alert Type</label>
              <select className="form-select" value={form.alert_type} onChange={e => setForm({...form, alert_type: e.target.value})} required>
                <option value="">Select Type</option>
                <option value="payment_due">Payment Due</option>
                <option value="overdue">Overdue</option>
                <option value="payment_received">Payment Received</option>
                <option value="system">System</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Severity</label>
              <select className="form-select" value={form.severity} onChange={e => setForm({...form, severity: e.target.value})} required>
                <option value="">Select</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Message</label>
              <input className="form-control" placeholder="Message" value={form.message} onChange={e => setForm({...form, message: e.target.value})} required />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-danger">
                <i className="bi bi-bell me-2"></i> Create Alert
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="row g-4">
        {alerts.map(a => (
          <div className="col-md-6 col-lg-4" key={a.alert_id}>
            <div className={`card border-0 shadow-sm h-100 border-start border-4 ${a.severity === 'high' ? 'border-danger' : a.severity === 'medium' ? 'border-warning' : 'border-success'}`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge bg-primary">{a.alert_type}</span>
                  <span className={`badge bg-${a.severity === 'high' ? 'danger' : a.severity === 'medium' ? 'warning text-dark' : 'success'}`}>
                    {a.severity}
                  </span>
                </div>
                <p className="card-text">{a.message}</p>
                <div className="text-muted small">
                  <div><i className="bi bi-person me-1"></i> {getUserName(a.user_id)}</div>
                  {a.loan_id && <div><i className="bi bi-cash-stack me-1"></i> Loan #{a.loan_id}</div>}
                  <div><i className="bi bi-clock me-1"></i> {a.created_at ? new Date(a.created_at).toLocaleString() : '-'}</div>
                </div>
              </div>
              <div className="card-footer bg-white border-0">
                <button className="btn btn-sm btn-outline-danger w-100" onClick={() => handleDelete(a.alert_id)}>
                  <i className="bi bi-trash me-1"></i> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alerts;
