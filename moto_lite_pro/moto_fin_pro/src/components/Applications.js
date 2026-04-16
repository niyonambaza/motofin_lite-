import React, { useState, useEffect } from 'react';
import { applicationsApi, usersApi, modelsApi } from '../api/api';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [models, setModels] = useState([]);
  const [form, setForm] = useState({ user_id: '', motorcycle_model_id: '', loan_amount_requested: '', down_payment: '', interest_rate: '', repayment_frequency: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [appRes, userRes, modelRes] = await Promise.all([
        applicationsApi.getAll(),
        usersApi.getAll(),
        modelsApi.getAll()
      ]);
      setApplications(appRes.data);
      setUsers(userRes.data);
      setModels(modelRes.data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, user_id: parseInt(form.user_id), motorcycle_model_id: parseInt(form.motorcycle_model_id), loan_amount_requested: parseFloat(form.loan_amount_requested), down_payment: parseFloat(form.down_payment), interest_rate: parseFloat(form.interest_rate) || 5 };
      if (editingId) {
        await applicationsApi.update(editingId, payload);
      } else {
        await applicationsApi.create(payload);
      }
      setForm({ user_id: '', motorcycle_model_id: '', loan_amount_requested: '', down_payment: '', interest_rate: '', repayment_frequency: '' });
      setEditingId(null);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleEdit = (app) => {
    setForm({ user_id: app.user_id, motorcycle_model_id: app.motorcycle_model_id, loan_amount_requested: app.loan_amount_requested, down_payment: app.down_payment, interest_rate: app.interest_rate, repayment_frequency: app.repayment_frequency });
    setEditingId(app.application_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await applicationsApi.delete(id);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const getUserName = (id) => users.find(u => u.user_id === id)?.full_name || id;
  const getModelName = (id) => models.find(m => m.model_id === id)?.model_name || id;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-file-earmark-text me-2 text-warning"></i>
        Loan Applications
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">{editingId ? 'Edit Application' : 'New Loan Application'}</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6 col-lg-3">
              <label className="form-label">User</label>
              <select className="form-select" value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} required>
                <option value="">Select User</option>
                {users.map(u => <option key={u.user_id} value={u.user_id}>{u.full_name}</option>)}
              </select>
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Motorcycle Model</label>
              <select className="form-select" value={form.motorcycle_model_id} onChange={e => setForm({...form, motorcycle_model_id: e.target.value})} required>
                <option value="">Select Model</option>
                {models.map(m => <option key={m.model_id} value={m.model_id}>{m.brand} {m.model_name}</option>)}
              </select>
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Loan Amount</label>
              <input className="form-control" type="number" placeholder="Amount" value={form.loan_amount_requested} onChange={e => setForm({...form, loan_amount_requested: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Down Payment</label>
              <input className="form-control" type="number" placeholder="Down Payment" value={form.down_payment} onChange={e => setForm({...form, down_payment: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-1">
              <label className="form-label">Interest %</label>
              <input className="form-control" type="number" step="0.1" placeholder="%" value={form.interest_rate} onChange={e => setForm({...form, interest_rate: e.target.value})} />
            </div>
            <div className="col-md-6 col-lg-1">
              <label className="form-label">Frequency</label>
              <input className="form-control" placeholder="Monthly" value={form.repayment_frequency} onChange={e => setForm({...form, repayment_frequency: e.target.value})} />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-warning">
                <i className="bi bi-save me-2"></i>
                {editingId ? 'Update' : 'Submit'} Application
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary ms-2" onClick={() => { setEditingId(null); setForm({ user_id: '', motorcycle_model_id: '', loan_amount_requested: '', down_payment: '', interest_rate: '', repayment_frequency: '' }); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Applications</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-person"></i> User</th>
                  <th><i className="bi bi-bicycle"></i> Model</th>
                  <th><i className="bi bi-currency-dollar"></i> Amount</th>
                  <th><i className="bi bi-cash"></i> Down Payment</th>
                  <th><i className="bi bi-percent"></i> Interest</th>
                  <th><i className="bi bi-calendar"></i> Frequency</th>
                  <th><i className="bi bi-gear"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(a => (
                  <tr key={a.application_id}>
                    <td>{a.application_id}</td>
                    <td className="fw-bold">{getUserName(a.user_id)}</td>
                    <td>{getModelName(a.motorcycle_model_id)}</td>
                    <td>${a.loan_amount_requested?.toLocaleString()}</td>
                    <td>${a.down_payment?.toLocaleString()}</td>
                    <td>{a.interest_rate}%</td>
                    <td>{a.repayment_frequency}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(a)}>
                        <i className="bi bi-pencil"></i> Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(a.application_id)}>
                        <i className="bi bi-trash"></i> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Applications;
