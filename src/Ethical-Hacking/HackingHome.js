import React from 'react';
import { Link } from 'react-router-dom';

export default function HackingHome() {
  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold text-primary">🛡️ TINCATY Ethical Hacking Tool</h1>
        <p className="lead text-muted mt-3">
          Explore automated penetration testing modules crafted for web application vulnerability analysis. 
          Empower your ethical hacking journey with precision tools.
        </p>
      </div>

      {/* Features Section */}
      <div className="row text-center mb-5">
        <div className="col-md-4 mb-4">
          <div className="card border-0 shadow h-100">
            <div className="card-body">
              <h5 className="card-title text-danger">🔐 SQL Injection Scanning</h5>
              <p className="card-text text-muted">Automate login bypass and input testing against SQL vulnerabilities in web forms.</p>
              <Link to="/sql" className="btn btn-outline-danger mt-2">SQL Injection</Link>
            </div>
          </div>
        </div>

        {/* Add More Tool Cards Below This (XSS, CSRF, etc.) */}
        <div className="col-md-4 mb-4">
          <div className="card border-0 shadow h-100">
            <div className="card-body">
              <h5 className="card-title text-warning">⚔️ More Tools Coming</h5>
              <p className="card-text text-muted">Stay tuned for advanced modules like XSS, CSRF, input fuzzing, header manipulation, and more.</p>
              <button className="btn btn-outline-secondary mt-2" disabled>Coming Soon</button>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card border-0 shadow h-100">
            <div className="card-body">
              <h5 className="card-title text-success">📄 Documentation</h5>
              <p className="card-text text-muted">Learn how to use each feature step-by-step. Understand test outcomes and harden your security posture.</p>
              <a href="#!" className="btn btn-outline-success mt-2">View Docs</a>
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="text-center mt-4">
        <p className="text-muted">Created for ethical use only. Please test on authorized targets.</p>
        <small className="text-primary">© 2025 TINCATY Security Toolkit</small>
      </div>
    </div>
  );
}
