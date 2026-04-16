import React, { useState, useEffect } from 'react';
import { investorsApi, loansApi } from '../api/api';

const Investors = () => {
  const [investors, setInvestors] = useState([]);
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ investor_id: '', loan_id: '', amount_invested: '', expected_return: '' });
  const [error, setError] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [invRes, loanRes] = await Promise.all([investorsApi.getAll(), loansApi.getAll()]);
      setInvestors(invRes.data);
      setLoans(loanRes.data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, investor_id: parseInt(form.investor_id), loan_id: parseInt(form.loan_id), amount_invested: parseFloat(form.amount_invested), expected_return: parseFloat(form.expected_return) || 0 };
      await investorsApi.create(payload);
      setForm({ investor_id: '', loan_id: '', amount_invested: '', expected_return: '' });
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this investment?')) return;
    try {
      await investorsApi.delete(id);
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-graph-up-arrow me-2 text-primary"></i>
        Investor Funding
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">Add New Investment</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Investor ID</label>
              <input className="form-control" type="number" placeholder="Investor ID" value={form.investor_id} onChange={e => setForm({...form, investor_id: e.target.value})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Loan</label>
              <select className="form-select" value={form.loan_id} onChange={e => setForm({...form, loan_id: e.target.value})} required>
                <option value="">Select Loan</option>
                {loans.map(l => <option key={l.loan_id} value={l.loan_id}>Loan #{l.loan_id}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Amount Invested</label>
              <input className="form-control" type="number" placeholder="Amount" value={form.amount_invested} onChange={e => setForm({...form, amount_invested: e.target.value})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Expected Return (%)</label>
              <input className="form-control" type="number" step="0.1" placeholder="%" value={form.expected_return} onChange={e => setForm({...form, expected_return: e.target.value})} />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-plus-circle me-2"></i> Add Investment
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Investments</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-person"></i> Investor ID</th>
                  <th><i className="bi bi-cash-stack"></i> Loan ID</th>
                  <th><i className="bi bi-currency-dollar"></i> Amount</th>
                  <th><i className="bi bi-graph-up"></i> Expected Return</th>
                  <th><i className="bi bi-gear"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {investors.map(i => (
                  <tr key={i.funding_id}>
                    <td>{i.funding_id}</td>
                    <td>Investor #{i.investor_id}</td>
                    <td>Loan #{i.loan_id}</td>
                    <td className="text-success fw-bold">${i.amount_invested?.toLocaleString()}</td>
                    <td><span className="badge bg-success">{i.expected_return}%</span></td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(i.funding_id)}>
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

export default Investors;
