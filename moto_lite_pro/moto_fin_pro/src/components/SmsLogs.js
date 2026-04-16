import React, { useState, useEffect } from 'react';
import { smsApi, usersApi } from '../api/api';

const SmsLogs = () => {
  const [smsLogs, setSmsLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ user_id: '', phone_number: '', message: '', type: '' });
  const [error, setError] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [smsRes, userRes] = await Promise.all([smsApi.getAll(), usersApi.getAll()]);
      setSmsLogs(smsRes.data);
      setUsers(userRes.data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, user_id: parseInt(form.user_id) };
      await smsApi.create(payload);
      setForm({ user_id: '', phone_number: '', message: '', type: '' });
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const getUserName = (id) => users.find(u => u.user_id === id)?.full_name || id;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-chat-dots me-2 text-info"></i>
        SMS Logs
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">Send SMS</h5>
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
              <label className="form-label">Phone Number</label>
              <input className="form-control" placeholder="+1234567890" value={form.phone_number} onChange={e => setForm({...form, phone_number: e.target.value})} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="">Select Type</option>
                <option value="reminder">Reminder</option>
                <option value="verification">Verification</option>
                <option value="alert">Alert</option>
                <option value="notification">Notification</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Message</label>
              <input className="form-control" placeholder="Message" value={form.message} onChange={e => setForm({...form, message: e.target.value})} required />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-info text-white">
                <i className="bi bi-send me-2"></i> Send SMS
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All SMS Logs</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-person"></i> User</th>
                  <th><i className="bi bi-phone"></i> Phone</th>
                  <th><i className="bi bi-chat-dots"></i> Message</th>
                  <th><i className="bi bi-tag"></i> Type</th>
                  <th><i className="bi bi-clock"></i> Date</th>
                </tr>
              </thead>
              <tbody>
                {smsLogs.map(s => (
                  <tr key={s.sms_id}>
                    <td>{s.sms_id}</td>
                    <td className="fw-bold">{getUserName(s.user_id)}</td>
                    <td>{s.phone_number}</td>
                    <td>{s.message}</td>
                    <td><span className="badge bg-info">{s.type || 'N/A'}</span></td>
                    <td>{s.sent_at ? new Date(s.sent_at).toLocaleString() : '-'}</td>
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

export default SmsLogs;
