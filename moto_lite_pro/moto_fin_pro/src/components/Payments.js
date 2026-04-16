import React, { useState, useEffect } from 'react';
import { paymentsApi, loansApi, usersApi } from '../api/api';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState({
    loan_id: '',
    user_id: '',
    amount: '',
    payment_method: ''
  });

  const [error, setError] = useState('');

  // NEW: editing state
  const [editingId, setEditingId] = useState(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [payRes, loanRes, userRes] = await Promise.all([
        paymentsApi.getAll(),
        loansApi.getAll(),
        usersApi.getAll()
      ]);

      setPayments(payRes.data);
      setLoans(loanRes.data);
      setUsers(userRes.data);

    } catch (err) {
      setError(err.message);
    }
  };

  // CREATE or UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        loan_id: parseInt(form.loan_id),
        user_id: parseInt(form.user_id),
        amount: parseFloat(form.amount),
        payment_method: form.payment_method
      };

      if (editingId) {
        // UPDATE MODE
        await paymentsApi.update(editingId, payload);
      } else {
        // CREATE MODE
        await paymentsApi.create(payload);
      }

      resetForm();
      fetchAll();

    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payment?')) return;

    try {
      await paymentsApi.delete(id);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT CLICK
  const handleEdit = (payment) => {
    setForm({
      loan_id: payment.loan_id,
      user_id: payment.user_id,
      amount: payment.amount,
      payment_method: payment.payment_method
    });

    setEditingId(payment.payment_id);
  };

  // RESET FORM
  const resetForm = () => {
    setForm({
      loan_id: '',
      user_id: '',
      amount: '',
      payment_method: ''
    });
    setEditingId(null);
  };

  const getUserName = (id) =>
    users.find(u => u.user_id === id)?.full_name || id;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-credit-card me-2 text-secondary"></i>
        Payments
      </h2>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* FORM */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">
            {editingId ? "Edit Payment" : "Record New Payment"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">

            <div className="col-md-3">
              <label className="form-label">Loan</label>
              <select
                className="form-select"
                value={form.loan_id}
                onChange={e => setForm({ ...form, loan_id: e.target.value })}
                required
              >
                <option value="">Select Loan</option>
                {loans.map(l => (
                  <option key={l.loan_id} value={l.loan_id}>
                    Loan #{l.loan_id}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">User</label>
              <select
                className="form-select"
                value={form.user_id}
                onChange={e => setForm({ ...form, user_id: e.target.value })}
                required
              >
                <option value="">Select User</option>
                {users.map(u => (
                  <option key={u.user_id} value={u.user_id}>
                    {u.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Amount</label>
              <input
                className="form-control"
                type="number"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Payment Method</label>
              <select
                className="form-select"
                value={form.payment_method}
                onChange={e => setForm({ ...form, payment_method: e.target.value })}
                required
              >
                <option value="">Select Method</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-secondary">
                {editingId ? "Update Payment" : "Add Payment"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </div>
      </div>

      {/* TABLE */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Payments</h5>
        </div>

        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Loan</th>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(p => (
                  <tr key={p.payment_id}>
                    <td>{p.payment_id}</td>
                    <td>Loan #{p.loan_id}</td>
                    <td>{getUserName(p.user_id)}</td>
                    <td>${p.amount}</td>
                    <td>{p.payment_method}</td>
                    <td>
                      {p.payment_date
                        ? new Date(p.payment_date).toLocaleDateString()
                        : '-'}
                    </td>

                    <td className="d-flex gap-2">
                      {/* EDIT BUTTON */}
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleEdit(p)}
                      >
                        Edit
                      </button>

                      {/* DELETE BUTTON */}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(p.payment_id)}
                      >
                        Delete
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

export default Payments;