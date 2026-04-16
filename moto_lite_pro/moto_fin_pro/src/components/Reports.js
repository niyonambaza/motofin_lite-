import React, { useState, useEffect, useCallback } from 'react';
import { loansApi, paymentsApi, applicationsApi, alertsApi, usersApi } from '../api/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const COLORS = ['#28a745', '#007bff', '#ffc107', '#dc3545', '#6c757d', '#17a2b8'];

const Reports = () => {
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportData, setReportData] = useState({
    newLoans: [],
    payments: [],
    newApplications: [],
    alerts: [],
    summary: { totalLoans: 0, totalPayments: 0, totalApplications: 0, totalAlerts: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState({ weeklyData: [], statusData: [], paymentTrend: [] });

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      const [loansRes, paymentsRes, appsRes, alertsRes, usersRes] = await Promise.all([
        loansApi.getAll(),
        paymentsApi.getAll(),
        applicationsApi.getAll(),
        alertsApi.getAll(),
        usersApi.getAll()
      ]);

      const dateStr = reportDate;
      
      const newLoans = loansRes.data.filter(l => {
        const created = l.created_at ? new Date(l.created_at).toISOString().split('T')[0] : null;
        return created === dateStr;
      });

      const payments = paymentsRes.data.filter(p => {
        const paymentDate = p.payment_date ? new Date(p.payment_date).toISOString().split('T')[0] : 
                           p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : null;
        return paymentDate === dateStr;
      });

      const newApplications = appsRes.data.filter(a => {
        const appDate = a.application_date ? new Date(a.application_date).toISOString().split('T')[0] : null;
        return appDate === dateStr;
      });

      const alerts = alertsRes.data.filter(a => {
        const alertDate = a.created_at ? new Date(a.created_at).toISOString().split('T')[0] : null;
        return alertDate === dateStr;
      });

      const users = usersRes.data;

      setReportData({
        newLoans: newLoans.map(l => ({
          ...l,
          user_name: users.find(u => u.user_id === l.user_id)?.full_name || 'Unknown'
        })),
        payments: payments.map(p => ({
          ...p,
          user_name: users.find(u => u.user_id === p.user_id)?.full_name || 'Unknown'
        })),
        newApplications: newApplications.map(a => ({
          ...a,
          user_name: users.find(u => u.user_id === a.user_id)?.full_name || 'Unknown'
        })),
        alerts: alerts.map(a => ({
          ...a,
          user_name: users.find(u => u.user_id === a.user_id)?.full_name || 'Unknown'
        })),
        summary: {
          totalLoans: newLoans.length,
          totalPayments: payments.length,
          totalApplications: newApplications.length,
          totalAlerts: alerts.length,
          totalLoanAmount: newLoans.reduce((sum, l) => sum + (parseFloat(l.total_amount) || 0), 0),
          totalPaymentAmount: payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0)
        }
      });

      // Process chart data
      const weeklyData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStr = d.toISOString().split('T')[0];
        
        const dayLoans = loansRes.data.filter(l => {
          const created = l.created_at ? new Date(l.created_at).toISOString().split('T')[0] : null;
          return created === dayStr;
        });
        
        const dayPayments = paymentsRes.data.filter(p => {
          const pd = p.payment_date ? new Date(p.payment_date).toISOString().split('T')[0] : 
                    p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : null;
          return pd === dayStr;
        });
        
        const dayApps = appsRes.data.filter(a => {
          const ad = a.application_date ? new Date(a.application_date).toISOString().split('T')[0] : null;
          return ad === dayStr;
        });

        weeklyData.push({
          date: dayStr.slice(5),
          Loans: dayLoans.length,
          Payments: dayPayments.length,
          Applications: dayApps.length
        });
      }

      const statusCounts = {};
      loansRes.data.forEach(l => {
        const status = l.status || 'unknown';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      });
      const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

      const paymentByDay = {};
      paymentsRes.data.forEach(p => {
        const pd = p.payment_date ? new Date(p.payment_date).toISOString().split('T')[0] : 
                  p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : null;
        if (pd) {
          paymentByDay[pd] = (paymentByDay[pd] || 0) + (parseFloat(p.amount) || 0);
        }
      });
      const paymentTrend = Object.entries(paymentByDay)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-7)
        .map(([date, amount]) => ({ date: date.slice(5), amount }));

      setChartData({ weeklyData, statusData, paymentTrend });
    } catch (err) {
      console.error('Error fetching report data:', err);
    } finally {
      setLoading(false);
    }
  }, [reportDate]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-warning',
      approved: 'bg-success',
      rejected: 'bg-danger',
      disbursed: 'bg-info',
      completed: 'bg-primary',
      defaulted: 'bg-dark',
      active: 'bg-success',
      restructured: 'bg-info',
      paused: 'bg-secondary'
    };
    return colors[status] || 'bg-secondary';
  };

  const getSeverityBadge = (severity) => {
    const colors = {
      low: 'bg-info',
      medium: 'bg-warning',
      high: 'bg-danger',
      critical: 'bg-dark'
    };
    return colors[severity] || 'bg-secondary';
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 fw-bold text-dark">
          <i className="bi bi-file-text me-2 text-primary"></i>
          Daily Activity Report
        </h2>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Report Date</label>
              <input 
                type="date" 
                className="form-control" 
                value={reportDate} 
                onChange={(e) => setReportDate(e.target.value)} 
              />
            </div>
            <div className="col-md-3">
              <button className="btn btn-primary w-100" onClick={fetchReportData}>
                <i className="bi bi-arrow-clockwise me-2"></i> Refresh Report
              </button>
            </div>
            <div className="col-md-3">
              <button className="btn btn-success w-100" onClick={() => window.print()}>
                <i className="bi bi-printer me-2"></i> Print Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <div className="row mb-4">
            <div className="col-md-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1 small">New Loans</p>
                      <h3 className="mb-0 fw-bold text-success">{reportData.summary.totalLoans}</h3>
                      <small className="text-success">${(reportData.summary.totalLoanAmount || 0).toLocaleString()}</small>
                    </div>
                    <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                      <i className="bi bi-cash-stack fs-4 text-success"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1 small">Payments Received</p>
                      <h3 className="mb-0 fw-bold text-primary">{reportData.summary.totalPayments}</h3>
                      <small className="text-primary">${(reportData.summary.totalPaymentAmount || 0).toLocaleString()}</small>
                    </div>
                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                      <i className="bi bi-credit-card fs-4 text-primary"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1 small">New Applications</p>
                      <h3 className="mb-0 fw-bold text-info">{reportData.summary.totalApplications}</h3>
                    </div>
                    <div className="bg-info bg-opacity-10 p-3 rounded-circle">
                      <i className="bi bi-file-earmark-plus fs-4 text-info"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1 small">System Alerts</p>
                      <h3 className="mb-0 fw-bold text-danger">{reportData.summary.totalAlerts}</h3>
                    </div>
                    <div className="bg-danger bg-opacity-10 p-3 rounded-circle">
                      <i className="bi bi-exclamation-triangle fs-4 text-danger"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-8">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-bar-chart me-2 text-primary"></i>
                    Weekly Activity (Last 7 Days)
                  </h5>
                </div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData.weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Loans" fill="#28a745" />
                      <Bar dataKey="Payments" fill="#007bff" />
                      <Bar dataKey="Applications" fill="#ffc107" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-pie-chart me-2 text-info"></i>
                    Loan Status Distribution
                  </h5>
                </div>
                <div className="card-body">
                  {chartData.statusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={chartData.statusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-muted text-center py-5">No loan data</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-graph-up me-2 text-success"></i>
                    Payment Trend (Last 7 Days)
                  </h5>
                </div>
                <div className="card-body">
                  {chartData.paymentTrend.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={chartData.paymentTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                        <Line type="monotone" dataKey="amount" stroke="#28a745" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-muted text-center py-4">No payment data</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-cash-stack me-2 text-success"></i>
                    New Loans ({reportData.newLoans.length})
                  </h5>
                </div>
                <div className="card-body">
                  {reportData.newLoans.length === 0 ? (
                    <p className="text-muted text-center py-3">No new loans on this date</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.newLoans.map(l => (
                            <tr key={l.loan_id}>
                              <td>{l.user_name}</td>
                              <td className="fw-bold">${(parseFloat(l.total_amount) || 0).toLocaleString()}</td>
                              <td><span className={`badge ${getStatusBadge(l.status)}`}>{l.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-credit-card me-2 text-primary"></i>
                    Payments ({reportData.payments.length})
                  </h5>
                </div>
                <div className="card-body">
                  {reportData.payments.length === 0 ? (
                    <p className="text-muted text-center py-3">No payments on this date</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Amount</th>
                            <th>Method</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.payments.map(p => (
                            <tr key={p.payment_id}>
                              <td>{p.user_name}</td>
                              <td className="fw-bold text-success">${(parseFloat(p.amount) || 0).toLocaleString()}</td>
                              <td>{p.payment_method}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-file-earmark-plus me-2 text-info"></i>
                    New Applications ({reportData.newApplications.length})
                  </h5>
                </div>
                <div className="card-body">
                  {reportData.newApplications.length === 0 ? (
                    <p className="text-muted text-center py-3">No new applications on this date</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.newApplications.map(a => (
                            <tr key={a.application_id}>
                              <td>{a.user_name}</td>
                              <td className="fw-bold">${(parseFloat(a.loan_amount_requested) || 0).toLocaleString()}</td>
                              <td><span className={`badge ${getStatusBadge(a.status)}`}>{a.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-0">
                  <h5 className="mb-0">
                    <i className="bi bi-exclamation-triangle me-2 text-danger"></i>
                    Alerts ({reportData.alerts.length})
                  </h5>
                </div>
                <div className="card-body">
                  {reportData.alerts.length === 0 ? (
                    <p className="text-muted text-center py-3">No alerts on this date</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Message</th>
                            <th>Severity</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportData.alerts.map(a => (
                            <tr key={a.alert_id}>
                              <td><span className="badge bg-secondary">{a.alert_type}</span></td>
                              <td>{a.message}</td>
                              <td><span className={`badge ${getSeverityBadge(a.severity)}`}>{a.severity}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
