import React, { useState, useEffect } from 'react';
import { modelsApi } from '../api/api';

const Models = () => {
  const [models, setModels] = useState([]);
  const [form, setForm] = useState({ brand: '', model_name: '', base_price: '', engine_cc: '', year: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { fetchModels(); }, []);

  const fetchModels = async () => {
    try {
      const { data } = await modelsApi.getAll();
      setModels(data);
    } catch (err) { setError(err.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, base_price: parseFloat(form.base_price), engine_cc: parseInt(form.engine_cc), year: parseInt(form.year) };
      if (editingId) {
        await modelsApi.update(editingId, payload);
      } else {
        await modelsApi.create(payload);
      }
      setForm({ brand: '', model_name: '', base_price: '', engine_cc: '', year: '' });
      setEditingId(null);
      fetchModels();
    } catch (err) { setError(err.message); }
  };

  const handleEdit = (model) => {
    setForm({ brand: model.brand, model_name: model.model_name, base_price: model.base_price, engine_cc: model.engine_cc, year: model.year });
    setEditingId(model.model_id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this model?')) return;
    try {
      await modelsApi.delete(id);
      fetchModels();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-bicycle me-2 text-info"></i>
        Motorcycle Models
      </h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">{editingId ? 'Edit Model' : 'Add New Model'}</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Brand</label>
              <input className="form-control" placeholder="Brand" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Model Name</label>
              <input className="form-control" placeholder="Model Name" value={form.model_name} onChange={e => setForm({...form, model_name: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Base Price</label>
              <input className="form-control" type="number" placeholder="Price" value={form.base_price} onChange={e => setForm({...form, base_price: e.target.value})} required />
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Engine CC</label>
              <input className="form-control" type="number" placeholder="CC" value={form.engine_cc} onChange={e => setForm({...form, engine_cc: e.target.value})} />
            </div>
            <div className="col-md-6 col-lg-2">
              <label className="form-label">Year</label>
              <input className="form-control" type="number" placeholder="Year" value={form.year} onChange={e => setForm({...form, year: e.target.value})} />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-info text-white">
                <i className="bi bi-save me-2"></i>
                {editingId ? 'Update Model' : 'Add Model'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary ms-2" onClick={() => { setEditingId(null); setForm({ brand: '', model_name: '', base_price: '', engine_cc: '', year: '' }); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-0">
          <h5 className="mb-0">All Models</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th><i className="bi bi-hash"></i> ID</th>
                  <th><i className="bi bi-tag"></i> Brand</th>
                  <th><i className="bi bi-bicycle"></i> Model</th>
                  <th><i className="bi bi-currency-dollar"></i> Price</th>
                  <th><i className="bi bi-gear"></i> Engine CC</th>
                  <th><i className="bi bi-calendar"></i> Year</th>
                  <th><i className="bi bi-gear"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {models.map(m => (
                  <tr key={m.model_id}>
                    <td>{m.model_id}</td>
                    <td><span className="badge bg-primary">{m.brand}</span></td>
                    <td className="fw-bold">{m.model_name}</td>
                    <td>${m.base_price?.toLocaleString()}</td>
                    <td>{m.engine_cc} cc</td>
                    <td>{m.year}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(m)}>
                        <i className="bi bi-pencil"></i> Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(m.model_id)}>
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

export default Models;
