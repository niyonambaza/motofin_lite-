import React, { useState, useEffect } from 'react';
import { usersApi } from '../api/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ full_name: '', email: '', phone_number: '', password_hash: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await usersApi.getAll();
      setUsers(data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await usersApi.update(editingId, { full_name: form.full_name, email: form.email });
      } else {
        await usersApi.create(form);
      }
      setForm({ full_name: '', email: '', phone_number: '', password_hash: '' });
      setEditingId(null);
      fetchUsers();
    } catch (err) { setError(err.message); }
  };

  const handleEdit = (user) => {
    setForm({ full_name: user.full_name, email: user.email, phone_number: user.phone_number, password_hash: '' });
    setEditingId(user.user_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await usersApi.delete(id);
      fetchUsers();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-people me-2 text-primary"></i>
        User Management
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">{editingId ? 'Edit User' : 'Add New User'}</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Full Name</label>
              <input className="form-control" placeholder="Full Name" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Phone Number</label>
              <input className="form-control" placeholder="Phone Number" value={form.phone_number} onChange={e => setForm({...form, phone_number: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-3">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" placeholder="Password" value={form.password_hash} onChange={e => setForm({...form, password_hash: e.target.value})} required={!editingId} />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-save me-2"></i>
                {editingId ? 'Update User' : 'Add User'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary ms-2" onClick={() => { setEditingId(null); setForm({ full_name: '', email: '', phone_number: '', password_hash: '' }); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Users</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-person"></i> Name</th>
                  <th><i className="bi bi-envelope"></i> Email</th>
                  <th><i className="bi bi-phone"></i> Phone</th>
                  <th><i className="bi bi-gear"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.user_id}>
                    <td>{u.user_id}</td>
                    <td className="fw-bold">{u.full_name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone_number}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(u)}>
                        <i className="bi bi-pencil"></i> Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.user_id)}>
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

export default Users;
