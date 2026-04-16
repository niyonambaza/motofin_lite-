import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/api';

const Login = ({ setAuth }) => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authApi.login(form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ 
        user_id: data.user_id, 
        full_name: data.full_name, 
        email: data.email,
        role: data.role,
        phone_number: data.phone_number,
        national_id: data.national_id,
        is_verified: data.is_verified,
        profile_picture_url: data.profile_picture_url
      }));
      setAuth(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}>
      <div className="card border-0 shadow-lg" style={{ width: '400px' }}>
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <i className="bi bi-motorcycle fs-1 text-primary"></i>
            <h3 className="mt-2 fw-bold text-dark">MotoFin_lite</h3>
            <p className="text-muted">Sign in to your account</p>
          </div>
          
          {error && <div className="alert alert-danger py-2">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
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
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="Enter your password"
                value={form.password} 
                onChange={e => setForm({...form, password: e.target.value})} 
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2"></span>
              ) : (
                <i className="bi bi-box-arrow-in-right me-2"></i>
              )}
              Sign In
            </button>
          </form>
          
          <div className="text-center mt-3">
            <p className="text-muted mb-0">Don't have an account? <Link to="/register" className="text-primary fw-bold">Register</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
