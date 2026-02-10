import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Memory = () => {
  const [scanRequest, setScanRequest] = useState({
    url: '',
    httpMethod: 'POST',
    jsonPayload: '{}',
    attackType: 'Memory Shadowing',
    headers: {},
    useBypassTechniques: true
  });
  const [scanResponse, setScanResponse] = useState(null);
  const [attackTypes, setAttackTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [customHeaderKey, setCustomHeaderKey] = useState('');
  const [customHeaderValue, setCustomHeaderValue] = useState('');

  useEffect(() => {
    // Fetch available attack types
    axios.get('http://localhost:8880/rest/api/scanner/attack-types')
      .then(response => {
        setAttackTypes(response.data);
      })
      .catch(error => {
        console.error('Error fetching attack types:', error);
      });
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setScanRequest(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addCustomHeader = () => {
    if (customHeaderKey && customHeaderValue) {
      setScanRequest(prev => ({
        ...prev,
        headers: {
          ...prev.headers,
          [customHeaderKey]: customHeaderValue
        }
      }));
      setCustomHeaderKey('');
      setCustomHeaderValue('');
    }
  };

  const removeHeader = (key) => {
    const newHeaders = { ...scanRequest.headers };
    delete newHeaders[key];
    setScanRequest(prev => ({
      ...prev,
      headers: newHeaders
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    axios.post('http://localhost:8880/rest/api/scanner/scan', scanRequest)
      .then(response => {
        setScanResponse(response.data);
      })
      .catch(error => {
        setScanResponse({
          vulnerable: false,
          description: `Error: ${error.response?.data?.message || error.message}`
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-8 offset-md-2">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h2 className="text-center">API Memory Vulnerability Scanner</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="url" className="form-label">API URL:</label>
                  <input
                    type="url"
                    className="form-control"
                    id="url"
                    name="url"
                    value={scanRequest.url}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="mb-3">
                  <label htmlFor="httpMethod" className="form-label">HTTP Method:</label>
                  <select
                    className="form-select"
                    id="httpMethod"
                    name="httpMethod"
                    value={scanRequest.httpMethod}
                    onChange={handleInputChange}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="attackType" className="form-label">Attack Type:</label>
                  <select
                    className="form-select"
                    id="attackType"
                    name="attackType"
                    value={scanRequest.attackType}
                    onChange={handleInputChange}
                  >
                    {attackTypes.map((type, index) => (
                      <option key={index} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="jsonPayload" className="form-label">JSON Payload:</label>
                  <textarea
                    className="form-control font-monospace"
                    id="jsonPayload"
                    name="jsonPayload"
                    rows="6"
                    value={scanRequest.jsonPayload}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="mb-3 form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="useBypassTechniques"
                    name="useBypassTechniques"
                    checked={scanRequest.useBypassTechniques}
                    onChange={handleInputChange}
                  />
                  <label className="form-check-label" htmlFor="useBypassTechniques">
                    Use WAF/Rate Limit Bypass Techniques
                  </label>
                </div>
                
                <div className="mb-3">
                  <label className="form-label">Custom Headers:</label>
                  <div className="input-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Header Key"
                      value={customHeaderKey}
                      onChange={(e) => setCustomHeaderKey(e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Header Value"
                      value={customHeaderValue}
                      onChange={(e) => setCustomHeaderValue(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={addCustomHeader}
                    >
                      Add Header
                    </button>
                  </div>
                  
                  {Object.keys(scanRequest.headers).length > 0 && (
                    <div className="mt-2">
                      {Object.entries(scanRequest.headers).map(([key, value]) => (
                        <div key={key} className="d-flex justify-content-between align-items-center mb-1">
                          <span className="badge bg-info text-dark">
                            {key}: {value}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeHeader(key)}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Scanning...' : 'Scan for Vulnerabilities'}
                  </button>
                </div>
              </form>
              
              {scanResponse && (
                <div className={`mt-4 p-3 border rounded ${scanResponse.vulnerable ? 'border-danger bg-danger bg-opacity-10' : 'border-success bg-success bg-opacity-10'}`}>
                  <h4 className={`text-center ${scanResponse.vulnerable ? 'text-danger' : 'text-success'}`}>
                    {scanResponse.vulnerable ? 'VULNERABLE' : 'NOT VULNERABLE'}
                  </h4>
                  
                  <div className="mt-3">
                    <h5>Details:</h5>
                    <p>{scanResponse.description}</p>
                    
                    {scanResponse.vulnerabilityType && (
                      <p><strong>Vulnerability Type:</strong> {scanResponse.vulnerabilityType}</p>
                    )}
                    
                    {scanResponse.payloadUsed && (
                      <div className="mt-2">
                        <h6>Payload Used:</h6>
                        <pre className="bg-dark text-white p-2 rounded">{scanResponse.payloadUsed}</pre>
                      </div>
                    )}
                    
                    {scanResponse.bypassTechniquesUsed && scanResponse.bypassTechniquesUsed.length > 0 && (
                      <div className="mt-2">
                        <h6>Bypass Techniques Applied:</h6>
                        <ul>
                          {scanResponse.bypassTechniquesUsed.map((tech, index) => (
                            <li key={index}>{tech}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {scanResponse.responseData && (
                      <div className="mt-2">
                        <h6>API Response:</h6>
                        <pre className="bg-dark text-white p-2 rounded">{scanResponse.responseData}</pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Memory;