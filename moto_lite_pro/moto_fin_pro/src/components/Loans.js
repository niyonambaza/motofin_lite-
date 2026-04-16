import React, { useState, useEffect } from 'react';
import { loansApi, usersApi, modelsApi, applicationsApi } from '../api/api';

const Loans = () => {
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [models, setModels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    application_id: '',
    user_id: '',
    motorcycle_model_id: '',
    principal_amount: '',
    interest_amount: '',
    total_amount: '',
    amount_paid: '',
    remaining_balance: '',
    installment_amount: '',
    repayment_frequency: 'monthly',
    start_date: '',
    expected_end_date: '',
    status: 'active'
  });
  const [editForm, setEditForm] = useState({ amount_paid: '', remaining_balance: '', status: '', last_payment_date: '', days_missed: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loanStatuses = ['active', 'completed', 'defaulted', 'restructured', 'paused'];
  const frequencies = ['daily', 'weekly', 'monthly'];

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [loansRes, usersRes, modelsRes, appsRes] = await Promise.all([
        loansApi.getAll(),
        usersApi.getAll(),
        modelsApi.getAll(),
        applicationsApi.getAll()
      ]);
      setLoans(loansRes.data);
      setUsers(usersRes.data);
      setModels(modelsRes.data);
      setApplications(appsRes.data);
    } catch (err) { setError(err.message); }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const principal = Number(form.principal_amount) || 0;
      const interest = Number(form.interest_amount) || 0;
      const total = principal + interest;
      const amountPaid = Number(form.amount_paid) || 0;

      const payload = {
        application_id: Number(form.application_id),
        user_id: Number(form.user_id),
        motorcycle_model_id: form.motorcycle_model_id ? Number(form.motorcycle_model_id) : null,
        principal_amount: principal,
        interest_amount: interest,
        total_amount: total,
        amount_paid: amountPaid,
        remaining_balance: total - amountPaid,
        installment_amount: Number(form.installment_amount) || 0,
        repayment_frequency: form.repayment_frequency,
        start_date: form.start_date,
        expected_end_date: form.expected_end_date,
        status: form.status
      };

      if (!payload.application_id || !payload.user_id || !principal || !interest || !payload.installment_amount || !payload.start_date || !payload.expected_end_date) {
        setError('Please fill all required fields');
        return;
      }

      await loansApi.create(payload);
      setForm({
        application_id: '', user_id: '', motorcycle_model_id: '',
        principal_amount: '', interest_amount: '',
        amount_paid: '', installment_amount: '',
        repayment_frequency: 'monthly', start_date: '', expected_end_date: '', status: 'active'
      });
      setShowCreate(false);
      fetchAll();
    } catch (err) { setError(err.response?.data?.error || err.message); }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        amount_paid: parseFloat(editForm.amount_paid),
        remaining_balance: parseFloat(editForm.remaining_balance),
        status: editForm.status,
        last_payment_date: editForm.last_payment_date || null,
        days_missed: editForm.days_missed ? parseInt(editForm.days_missed) : 0
      };
      await loansApi.update(editingId, payload);
      setEditForm({ amount_paid: '', remaining_balance: '', status: '', last_payment_date: '', days_missed: '' });
      setEditingId(null);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleEdit = (loan) => {
    setEditForm({
      amount_paid: loan.amount_paid || '',
      remaining_balance: loan.remaining_balance || '',
      status: loan.status || 'active',
      last_payment_date: loan.last_payment_date ? loan.last_payment_date.split('T')[0] : '',
      days_missed: loan.days_missed || ''
    });
    setEditingId(loan.loan_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this loan?')) return;
    try {
      await loansApi.delete(id);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const getUserName = (id) => users.find(u => u.user_id === id)?.full_name || id;
  const getModelName = (id) => models.find(m => m.model_id === id)?.model_name || id;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 fw-bold text-dark">
          <i className="bi bi-cash-stack me-2 text-success"></i>
          Active Loans
        </h2>
        <button className="btn btn-success" onClick={() => setShowCreate(!showCreate)}>
          <i className="bi bi-plus-lg me-2"></i> Create New Loan
        </button>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {showCreate && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-0">
            <h5 className="mb-0">Create New Loan</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreateSubmit} className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Application</label>
                <select className="form-select" value={form.application_id} onChange={e => {
                  const selectedApp = applications.find(a => Number(a.application_id) === Number(e.target.value));
                  setForm({
                    ...form, 
                    application_id: e.target.value, 
                    user_id: selectedApp?.user_id ? String(selectedApp.user_id) : '',
                    motorcycle_model_id: selectedApp?.motorcycle_model_id ? String(selectedApp.motorcycle_model_id) : ''
                  });
                }} required>
                  <option value="">Select Application</option>
                  {applications && applications.filter(a => a.status === 'approved').length > 0 ? (
                    applications.filter(a => a.status === 'approved').map(a => (
                      <option key={a.application_id} value={a.application_id}>
                        #{a.application_id} - {getUserName(a.user_id)} - ${a.loan_amount_requested?.toLocaleString()}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>No approved applications</option>
                  )}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">User</label>
                <select className="form-select" value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} required>
                  <option value="">Select User</option>
                  {users.map(u => <option key={u.user_id} value={u.user_id}>{u.full_name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Motorcycle Model</label>
                <select className="form-select" value={form.motorcycle_model_id} onChange={e => setForm({...form, motorcycle_model_id: e.target.value})}>
                  <option value="">Select Model</option>
                  {models.map(m => <option key={m.model_id} value={m.model_id}>{m.brand} {m.model_name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  {loanStatuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Principal Amount</label>
                <input className="form-control" type="number" placeholder="Principal Amount" value={form.principal_amount} onChange={e => setForm({...form, principal_amount: e.target.value})} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Interest Amount</label>
                <input className="form-control" type="number" placeholder="Interest Amount" value={form.interest_amount} onChange={e => setForm({...form, interest_amount: e.target.value})} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Installment Amount</label>
                <input className="form-control" type="number" placeholder="Installment Amount" value={form.installment_amount} onChange={e => setForm({...form, installment_amount: e.target.value})} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Repayment Frequency</label>
                <select className="form-select" value={form.repayment_frequency} onChange={e => setForm({...form, repayment_frequency: e.target.value})}>
                  {frequencies.map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Start Date</label>
                <input className="form-control" type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Expected End Date</label>
                <input className="form-control" type="date" value={form.expected_end_date} onChange={e => setForm({...form, expected_end_date: e.target.value})} required />
              </div>
              <div className="col-md-3">
                <label className="form-label">Amount Paid (Optional)</label>
                <input className="form-control" type="number" placeholder="0" value={form.amount_paid} onChange={e => setForm({...form, amount_paid: e.target.value})} />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-success">
                  <i className="bi bi-check-lg me-2"></i> Create Loan
                </button>
                <button type="button" className="btn btn-secondary ms-2" onClick={() => setShowCreate(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {editingId && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-0">
            <h5 className="mb-0">Update Loan Payment</h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleEditSubmit} className="row g-3">
              <div className="col-md-2">
                <label className="form-label">Amount Paid</label>
                <input className="form-control" type="number" placeholder="Amount Paid" value={editForm.amount_paid} onChange={e => setEditForm({...editForm, amount_paid: e.target.value})} required />
              </div>
              <div className="col-md-2">
                <label className="form-label">Remaining Balance</label>
                <input className="form-control" type="number" placeholder="Remaining Balance" value={editForm.remaining_balance} onChange={e => setEditForm({...editForm, remaining_balance: e.target.value})} required />
              </div>
              <div className="col-md-2">
                <label className="form-label">Loan Status</label>
                <select className="form-select" value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})} required>
                  {loanStatuses.map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Last Payment Date</label>
                <input className="form-control" type="date" value={editForm.last_payment_date} onChange={e => setEditForm({...editForm, last_payment_date: e.target.value})} />
              </div>
              <div className="col-md-2">
                <label className="form-label">Days Missed</label>
                <input className="form-control" type="number" placeholder="0" value={editForm.days_missed} onChange={e => setEditForm({...editForm, days_missed: e.target.value})} />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-success">
                  <i className="bi bi-save me-2"></i> Update Loan
                </button>
                <button type="button" className="btn btn-secondary ms-2" onClick={() => { setEditingId(null); setEditForm({ amount_paid: '', remaining_balance: '', status: '', last_payment_date: '', days_missed: '' }); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Active Loans</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-person"></i> User</th>
                  <th><i className="bi bi-bicycle"></i> Motorcycle</th>
                  <th><i className="bi bi-cash"></i> Principal</th>
                  <th><i className="bi bi-percent"></i> Interest</th>
                  <th><i className="bi bi-currency-dollar"></i> Total</th>
                  <th><i className="bi bi-check"></i> Paid</th>
                  <th><i className="bi bi-wallet2"></i> Balance</th>
                  <th><i className="bi bi-info-circle"></i> Status</th>
                  <th><i className="bi bi-gear"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map(l => (
                  <tr key={l.loan_id}>
                    <td>{l.loan_id}</td>
                    <td>{getUserName(l.user_id)}</td>
                    <td>{getModelName(l.motorcycle_model_id) || '-'}</td>
                    <td>${l.principal_amount?.toLocaleString()}</td>
                    <td>${l.interest_amount?.toLocaleString()}</td>
                    <td className="fw-bold">${l.total_amount?.toLocaleString()}</td>
                    <td className="text-success">${l.amount_paid?.toLocaleString()}</td>
                    <td className="text-danger fw-bold">${l.remaining_balance?.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${l.status === 'active' ? 'bg-success' : l.status === 'completed' ? 'bg-primary' : l.status === 'defaulted' ? 'bg-danger' : 'bg-warning'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-success me-1" onClick={() => handleEdit(l)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(l.loan_id)}>
                        <i className="bi bi-trash"></i>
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

export default Loans;
