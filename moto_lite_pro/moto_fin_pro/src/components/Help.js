import React, { useState } from 'react';

const Help = () => {
  const [showModal, setShowModal] = useState(null);

  const topics = [
    { id: 'getting-started', title: 'Getting Started', icon: 'bi-rocket', color: 'primary' },
    { id: 'users', title: 'Users Management', icon: 'bi-people', color: 'info' },
    { id: 'motorcycles', title: 'Motorcycles', icon: 'bi-bicycle', color: 'success' },
    { id: 'applications', title: 'Loan Applications', icon: 'bi-file-earmark-text', color: 'warning' },
    { id: 'loans', title: 'Active Loans', icon: 'bi-cash-stack', color: 'success' },
    { id: 'payments', title: 'Payments', icon: 'bi-credit-card', color: 'info' },
    { id: 'investors', title: 'Investors', icon: 'bi-graph-up-arrow', color: 'warning' },
    { id: 'alerts', title: 'Alerts', icon: 'bi-bell', color: 'danger' },
    { id: 'reports', title: 'Reports', icon: 'bi-file-text', color: 'primary' }
  ];

  const content = {
    'getting-started': [
      { q: 'How do I log in?', a: 'Use your email and password on the login page. Contact admin if you don\'t have an account.' },
      { q: 'What is MotoFin Lite?', a: 'MotoFin Lite is a motorcycle financing management system that helps track loan applications, active loans, payments, and more.' },
      { q: 'How do I navigate?', a: 'Use the navigation menu at the top to access different sections like Users, Motorcycles, Applications, Loans, etc.' },
      { q: 'What do the colors mean?', a: 'Green indicates success/active, Yellow is pending/warning, Red is error/rejected, Blue is informational.' }
    ],
    'users': [
      { q: 'How do I add a new user?', a: 'Go to Users page, click "Add User" button, fill in the form with user details and click Save.' },
      { q: 'Can I edit user information?', a: 'Yes, click the Edit button next to any user to modify their details.' },
      { q: 'How do I deactivate a user?', a: 'Delete the user from the Users page. This will remove their access to the system.' },
      { q: 'What user roles are available?', a: 'The system supports different roles including admin, loan officer, and customer.' }
    ],
    'motorcycles': [
      { q: 'How do I add motorcycle models?', a: 'Go to Motorcycles page, click "Add Model", enter brand, model name, price, engine capacity, and year.' },
      { q: 'Can I update motorcycle prices?', a: 'Yes, click Edit on any motorcycle model to update its details.' },
      { q: 'How are motorcycles linked to loans?', a: 'When creating a loan application, you select the motorcycle model the customer wants to finance.' }
    ],
    'applications': [
      { q: 'How do I create a loan application?', a: 'Go to Applications, click "New Application", select user, motorcycle model, enter loan amount, down payment, and submit.' },
      { q: 'What are the application statuses?', a: 'Pending (awaiting review), Approved (accepted), Rejected (denied), Disbursed (funds released), Completed (paid off), Defaulted (payment failed).' },
      { q: 'How do I approve an application?', a: 'Click Edit on an application, change status to "approved", and save.' },
      { q: 'Can I delete an application?', a: 'Yes, but only pending applications should be deleted. Approved applications should be marked as rejected instead.' }
    ],
    'loans': [
      { q: 'How do I create a new loan?', a: 'Go to Loans page, click "Create New Loan", select application, user, enter amounts and dates, then save.' },
      { q: 'What loan statuses are available?', a: 'Active (currently paying), Completed (fully paid), Defaulted (payment failed), Restructured (terms changed), Paused (temporarily stopped).' },
      { q: 'How do I update loan status?', a: 'Click Update Payment on a loan, modify amount paid, remaining balance, status, and save.' },
      { q: 'Can I delete a loan?', a: 'Yes, but only if it has no associated payments. Use with caution.' }
    ],
    'payments': [
      { q: 'How do I record a payment?', a: 'Go to Payments page, click "Add Payment", select loan, user, enter amount and payment method.' },
      { q: 'What payment methods are supported?', a: 'Cash, Bank Transfer, Mobile Money, Cheque, and other methods configured by your organization.' },
      { q: 'How do payments affect loans?', a: 'When a payment is recorded, update the loan\'s amount paid and remaining balance in the Loans section.' }
    ],
    'investors': [
      { q: 'How do I add investor funding?', a: 'Go to Investors page, click "Add Investment", select investor, loan, enter amount invested and expected return.' },
      { q: 'What is investor funding used for?', a: 'Investors provide capital to fund motorcycle loans. Track who invested in which loan and expected returns.' }
    ],
    'alerts': [
      { q: 'How do alerts work?', a: 'Alerts notify you of important events like missed payments, due dates, or system issues.' },
      { q: 'How do I create an alert?', a: 'Go to Alerts page, click "Create Alert", select user/loan, enter alert type, severity, and message.' },
      { q: 'What severity levels are available?', a: 'Low (minor), Medium (attention needed), High (urgent), Critical (immediate action required).' }
    ],
    'reports': [
      { q: 'How do I generate reports?', a: 'Go to Reports page, select a date, and view daily activity including loans, payments, applications, and alerts.' },
      { q: 'What charts are available?', a: 'Weekly activity bar chart, loan status pie chart, and payment trend line chart.' },
      { q: 'Can I print reports?', a: 'Yes, click the Print Report button to print or save as PDF.' }
    ]
  };

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">
        <i className="bi bi-question-circle me-2 text-primary"></i>
        Help Center
      </h2>

      <div className="row">
        {topics.map(topic => (
          <div className="col-md-4 col-lg-3 mb-4" key={topic.id}>
            <div 
              className="card border-0 shadow-sm h-100 topic-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setShowModal(topic.id)}
            >
              <div className="card-body text-center">
                <div className={`bg-${topic.color} bg-opacity-10 p-3 rounded-circle d-inline-block mb-3`}>
                  <i className={`bi ${topic.icon} fs-3 text-${topic.color}`}></i>
                </div>
                <h5 className="fw-bold text-dark">{topic.title}</h5>
                <p className="text-muted small mb-0">Click to view help</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card border-0 shadow-sm mt-2">
        <div className="card-body py-3">
          <div className="d-flex justify-content-between align-items-center">
            <span className="text-muted">Need more assistance?</span>
            <button className="btn btn-outline-primary btn-sm" onClick={() => setShowModal('contact')}>
              <i className="bi bi-envelope me-1"></i> Contact Support
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowModal(null)}>
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-question-circle me-2"></i>
                  {showModal === 'contact' ? 'Contact Support' : topics.find(t => t.id === showModal)?.title}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(null)}></button>
              </div>
              <div className="modal-body">
                {showModal === 'contact' ? (
                  <div className="text-center py-3">
                    <i className="bi bi-headset fs-1 text-primary mb-3"></i>
                    <h5>We're here to help!</h5>
                    <p className="text-muted">Contact our support team for any questions or issues.</p>
                    <div className="mt-4">
                      <p className="mb-2"><i className="bi bi-envelope me-2"></i>moto-fin-lite@gmail.com</p>
                      <p className="mb-2"><i className="bi bi-phone me-2"></i>+250793276363</p>
                      <p className="mb-0"><i className="bi bi-clock me-2"></i>Mon-Fri: 8AM - 6PM</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    {content[showModal]?.map((item, index) => (
                      <div key={index} className="mb-3 p-3 bg-light rounded">
                        <h6 className="text-primary fw-bold mb-2">
                          <i className="bi bi-question-circle-fill me-2"></i>
                          {item.q}
                        </h6>
                        <p className="text-muted mb-0">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .topic-card:hover {
          transform: translateY(-5px);
          transition: transform 0.2s;
        }
      `}</style>
    </div>
  );
};

export default Help;
