import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/api';

const Register = ({ setAuth }) => {
  const [form, setForm] = useState({ 
    full_name: '', 
    email: '', 
    phone_number: '', 
    national_id: '',
    password: '',
    role: 'user',
    profile_picture_url: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authApi.register(form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ 
        user_id: data.user_id, 
        full_name: data.full_name, 
        email: data.email,
        role: data.role
      }));
      setAuth(true);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
      <div className="card border-0 shadow-lg" style={{ width: '500px' }}>
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <i className="bi bi-motorcycle fs-1 text-primary"></i>
            <h3 className="mt-2 fw-bold text-dark">Create Account</h3>
            <p className="text-muted">Join MotoFin_lite account today</p>
          </div>
          
          {error && <div className="alert alert-danger py-2">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter your full name"
                  value={form.full_name} 
                  onChange={e => setForm({...form, full_name: e.target.value})} 
                  required 
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Email</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="Enter your email"
                  value={form.email} 
                  onChange={e => setForm({...form, email: e.target.value})} 
                  required 
                />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Phone Number</label>
                <input 
                  type="tel" 
                  className="form-control" 
                  placeholder="Enter your phone number"
                  value={form.phone_number} 
                  onChange={e => setForm({...form, phone_number: e.target.value})} 
                  required 
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">National ID</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter your national ID"
                  value={form.national_id} 
                  onChange={e => setForm({...form, national_id: e.target.value})} 
                />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="Create a password"
                  value={form.password} 
                  onChange={e => setForm({...form, password: e.target.value})} 
                  required 
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Role</label>
                <select 
                  className="form-select"
                  value={form.role} 
                  onChange={e => setForm({...form, role: e.target.value})}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="agent">Agent</option>
                </select>
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2"></span>
              ) : (
                <i className="bi bi-person-plus me-2"></i>
              )}
              Create Account
            </button>
          </form>
          
          <div className="text-center mt-3">
            <p className="text-muted mb-0">Already have an account? <Link to="/login" className="text-primary fw-bold">Sign In</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
