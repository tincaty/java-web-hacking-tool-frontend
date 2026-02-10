import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function CACHEDPOISONING() {
  const [formData, setFormData] = useState({
    targetUrl: '',
    payload: 'evil.com',
    httpMethod: 'GET',
    cdnType: '',
    akamaiDeception: false,
    serviceWorkerPoisoning: false,
    cloudflareBypass: false,
    awsEdgeCase: false,
    advancedSeleniumDetection: true,
    methodOverride: false,
    cacheKeyInjection: false,
    headers: {},
    bodyParams: {}
  });

  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [headerKey, setHeaderKey] = useState('');
  const [headerValue, setHeaderValue] = useState('');
  const [paramKey, setParamKey] = useState('');
  const [paramValue, setParamValue] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addHeader = () => {
    if (headerKey && headerValue) {
      setFormData(prev => ({
        ...prev,
        headers: { ...prev.headers, [headerKey]: headerValue }
      }));
      setHeaderKey('');
      setHeaderValue('');
    }
  };

  const addParam = () => {
    if (paramKey && paramValue) {
      setFormData(prev => ({
        ...prev,
        bodyParams: { ...prev.bodyParams, [paramKey]: paramValue }
      }));
      setParamKey('');
      setParamValue('');
    }
  };

  const removeHeader = (key) => {
    const newHeaders = { ...formData.headers };
    delete newHeaders[key];
    setFormData(prev => ({ ...prev, headers: newHeaders }));
  };

  const removeParam = (key) => {
    const newParams = { ...formData.bodyParams };
    delete newParams[key];
    setFormData(prev => ({ ...prev, bodyParams: newParams }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);
    
    try {
      const params = new URLSearchParams();
      params.append('targetUrl', formData.targetUrl);
      params.append('payload', formData.payload);
      params.append('httpMethod', formData.httpMethod);
      if (formData.cdnType) params.append('cdnType', formData.cdnType);
      params.append('akamaiDeception', formData.akamaiDeception);
      params.append('serviceWorkerPoisoning', formData.serviceWorkerPoisoning);
      params.append('cloudflareBypass', formData.cloudflareBypass);
      params.append('awsEdgeCase', formData.awsEdgeCase);
      params.append('advancedSeleniumDetection', formData.advancedSeleniumDetection);
      params.append('methodOverride', formData.methodOverride);
      params.append('cacheKeyInjection', formData.cacheKeyInjection);
      
      // Add headers
      Object.entries(formData.headers).forEach(([key, value]) => {
        params.append(`headers.${key}`, value);
      });
      
      // Add body params
      Object.entries(formData.bodyParams).forEach(([key, value]) => {
        params.append(`bodyParams.${key}`, value);
      });
      
      const res = await axios.get('http://localhost:8880/rest/api/cache/test', { params });
      
      setResponse({
        ...res.data,
        success: true,
        timestamp: new Date().toLocaleString()
      });
    } catch (err) {
      setResponse({
        error: err.response?.data?.error || err.message,
        status: 'error',
        success: false,
        timestamp: new Date().toLocaleString()
      });
    } finally {
      setLoading(false);
    }
  };

  const renderTechniqueResult = (title, content, isScript = false) => {
    if (!content) return null;
    
    return (
      <div className="result-section mb-4">
        <h5 className="text-primary">{title}</h5>
        <div className="card">
          <div className="card-body">
            {isScript ? (
              <pre className="bg-light p-3">{content}</pre>
            ) : (
              <pre>{JSON.stringify(content, null, 2)}</pre>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderResponse = () => {
    if (!response) return null;

    return (
      <div className="mt-4">
        <div className={`card ${response.error ? 'border-danger' : 'border-success'}`}>
          <div className={`card-header ${response.error ? 'bg-danger' : 'bg-success'} text-white d-flex justify-content-between`}>
            <h3 className="h6 mb-0">
              {response.error ? 'Test Failed' : 'Test Results'}
            </h3>
            <small>{response.timestamp}</small>
          </div>
          <div className="card-body">
            {response.error ? (
              <div className="alert alert-danger">
                <strong>Error:</strong> {response.error}
              </div>
            ) : (
              <div className="test-results">
                {renderTechniqueResult("Akamai Cache Deception", response.akamaiResult)}
                {renderTechniqueResult("Service Worker Poisoning", response.serviceWorkerScript, true)}
                {renderTechniqueResult("Cloudflare Bypass", response.cloudflareResult)}
                {renderTechniqueResult("AWS Edge Case", response.awsResult)}
                {renderTechniqueResult("Method Override", response.methodOverrideResult)}
                {renderTechniqueResult("Cache Key Injection", response.cacheKeyResult)}

                {response.seleniumDetection !== undefined && (
                  <div className={`alert ${response.seleniumDetection ? 'alert-success' : 'alert-warning'}`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="mb-0">Selenium Detection</h5>
                      <span className={`badge ${response.seleniumDetection ? 'bg-success' : 'bg-warning'}`}>
                        {response.seleniumDetection ? 'Poisoning Detected' : 'No Poisoning Detected'}
                      </span>
                    </div>
                    
                    {response.browserHeaders && (
                      <div className="mt-3">
                        <h6>Browser Headers</h6>
                        <pre className="bg-light p-2">{JSON.stringify(response.browserHeaders, null, 2)}</pre>
                      </div>
                    )}

                    {response.serviceWorkerStatus && (
                      <div className="mt-3">
                        <h6>Service Worker Status</h6>
                        <pre className="bg-light p-2">{JSON.stringify(response.serviceWorkerStatus, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="card shadow-lg">
        <div className="card-header bg-dark text-white">
          <h2 className="h4 mb-0">Cache Poisoning Tester</h2>
          <p className="mb-0">Comprehensive tool for testing web cache vulnerabilities (GET requests only)</p>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-8">
                <label className="form-label">Target URL*</label>
                <input
                  type="url"
                  className="form-control"
                  name="targetUrl"
                  value={formData.targetUrl}
                  onChange={handleChange}
                  required
                  placeholder="https://example.com/vulnerable/endpoint"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">HTTP Method</label>
                <select
                  className="form-select"
                  name="httpMethod"
                  value={formData.httpMethod}
                  onChange={handleChange}
                  disabled
                >
                  <option value="GET">GET</option>
                </select>
              </div>
            </div>
            
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label">Payload*</label>
                <input
                  type="text"
                  className="form-control"
                  name="payload"
                  value={formData.payload}
                  onChange={handleChange}
                  required
                  placeholder="evil.com"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">CDN Type</label>
                <select
                  className="form-select"
                  name="cdnType"
                  value={formData.cdnType}
                  onChange={handleChange}
                >
                  <option value="">None</option>
                  <option value="AKAMAI">Akamai</option>
                  <option value="CLOUDFLARE">Cloudflare</option>
                  <option value="AWS">AWS CloudFront</option>
                </select>
              </div>
            </div>
            
            <div className="row mb-3">
              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-header bg-primary text-white">
                    <h3 className="h6 mb-0">Attack Techniques</h3>
                  </div>
                  <div className="card-body">
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="akamaiDeception"
                        name="akamaiDeception"
                        checked={formData.akamaiDeception}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="akamaiDeception">
                        Akamai Cache Deception
                      </label>
                    </div>
                    
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="serviceWorkerPoisoning"
                        name="serviceWorkerPoisoning"
                        checked={formData.serviceWorkerPoisoning}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="serviceWorkerPoisoning">
                        Service Worker Poisoning
                      </label>
                    </div>
                    
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="cloudflareBypass"
                        name="cloudflareBypass"
                        checked={formData.cloudflareBypass}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="cloudflareBypass">
                        Cloudflare Bypass
                      </label>
                    </div>
                    
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="awsEdgeCase"
                        name="awsEdgeCase"
                        checked={formData.awsEdgeCase}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="awsEdgeCase">
                        AWS Edge Case
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-header bg-primary text-white">
                    <h3 className="h6 mb-0">Advanced Options</h3>
                  </div>
                  <div className="card-body">
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="advancedSeleniumDetection"
                        name="advancedSeleniumDetection"
                        checked={formData.advancedSeleniumDetection}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="advancedSeleniumDetection">
                        Selenium Detection
                      </label>
                    </div>
                    
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="methodOverride"
                        name="methodOverride"
                        checked={formData.methodOverride}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="methodOverride">
                        HTTP Method Override
                      </label>
                    </div>
                    
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="cacheKeyInjection"
                        name="cacheKeyInjection"
                        checked={formData.cacheKeyInjection}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="cacheKeyInjection">
                        Cache Key Injection
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="row mb-3">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header bg-secondary text-white">
                    <h3 className="h6 mb-0">Custom Headers</h3>
                  </div>
                  <div className="card-body">
                    <div className="input-group mb-2">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Header Key"
                        value={headerKey}
                        onChange={(e) => setHeaderKey(e.target.value)}
                      />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Header Value"
                        value={headerValue}
                        onChange={(e) => setHeaderValue(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={addHeader}
                      >
                        Add
                      </button>
                    </div>
                    
                    <div className="headers-list" style={{maxHeight: '150px', overflowY: 'auto'}}>
                      {Object.entries(formData.headers).map(([key, value]) => (
                        <div key={key} className="d-flex justify-content-between align-items-center mb-1">
                          <code className="text-break">
                            {key}: {value}
                          </code>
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
                  </div>
                </div>
              </div>
              
              <div className="col-md-6">
                <div className="card">
                  <div className="card-header bg-secondary text-white">
                    <h3 className="h6 mb-0">Request Parameters</h3>
                  </div>
                  <div className="card-body">
                    <div className="input-group mb-2">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Parameter Key"
                        value={paramKey}
                        onChange={(e) => setParamKey(e.target.value)}
                      />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Parameter Value"
                        value={paramValue}
                        onChange={(e) => setParamValue(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={addParam}
                      >
                        Add
                      </button>
                    </div>
                    
                    <div className="params-list" style={{maxHeight: '150px', overflowY: 'auto'}}>
                      {Object.entries(formData.bodyParams).map(([key, value]) => (
                        <div key={key} className="d-flex justify-content-between align-items-center mb-1">
                          <code className="text-break">
                            {key}: {value}
                          </code>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeParam(key)}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="d-grid gap-2">
              <button 
                type="submit" 
                className="btn btn-danger btn-lg py-3"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Testing...
                  </>
                ) : (
                  'Execute Cache Poisoning Test'
                )}
              </button>
            </div>
          </form>
          
          {renderResponse()}
        </div>
        <div className="card-footer text-muted">
          <small>Use this tool responsibly and only on systems you have permission to test</small>
        </div>
      </div>
    </div>
  );
}