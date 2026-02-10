import React, { useState } from 'react';

const NeweggExploit = () => {
  // Main state
  const [exploitType, setExploitType] = useState('XSS');
  const [targetUrl, setTargetUrl] = useState('');
  const [inputs, setInputs] = useState({
    payload: '<script>alert("XSS_TEST")</script>',
    injectionPoint: 'URL',
    detection: 'alert'
  });
  const [bypassOptions, setBypassOptions] = useState({
    bypassCaptcha: false,
    bypassRateLimit: false,
    bypassWAF: false,
    useProxy: false,
    proxyAddress: '127.0.0.1:8080'
  });
  const [debugOptions, setDebugOptions] = useState({
    debugMode: false,
    captureScreenshot: false, // Changed default to false
    authorizedTesting: false
  });
  const [result, setResult] = useState(null); // Changed to store JSON object
  const [isLoading, setIsLoading] = useState(false);

  // Input handlers
  const handleInputChange = (e) => {
    setInputs({
      ...inputs,
      [e.target.name]: e.target.value
    });
  };

  const handleBypassChange = (e) => {
    setBypassOptions({
      ...bypassOptions,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  const handleDebugChange = (e) => {
    setDebugOptions({
      ...debugOptions,
      [e.target.name]: e.target.checked
    });
  };

  // Execute exploit
  const executeExploit = async () => {
    setIsLoading(true);
    setResult(null);

    const request = {
      targetUrl,
      exploitType,
      inputs,
      ...bypassOptions,
      ...debugOptions
    };

    try {
      const response = await fetch('http://localhost:8880/rest/api/exploits/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        credentials: 'include'
      });

      const data = await response.json();
      setResult(data); // Store the entire JSON response
    } catch (error) {
      setResult({
        error: true,
        message: `Network Error: ${error.message}`,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Format JSON for display
  const formatJson = (json) => {
    return JSON.stringify(json, null, 2);
  };

  // Render input fields based on exploit type
  const renderInputFields = () => {
    switch (exploitType) {
      case 'XSS':
        return (
          <>
            <div className="mb-3">
              <label className="form-label">XSS Payload</label>
              <input
                type="text"
                className="form-control"
                name="payload"
                value={inputs.payload}
                onChange={handleInputChange}
                placeholder="<script>alert(1)</script>"
              />
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Injection Point</label>
                <select
                  className="form-select"
                  name="injectionPoint"
                  value={inputs.injectionPoint}
                  onChange={handleInputChange}
                >
                  <option value="URL">URL Parameter</option>
                  <option value="inputField">Form Input</option>
                  <option value="DOM">DOM Injection</option>
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Detection Method</label>
                <select
                  className="form-select"
                  name="detection"
                  value={inputs.detection}
                  onChange={handleInputChange}
                >
                  <option value="alert">Alert Popup</option>
                  <option value="console">Console Log</option>
                  <option value="dom">DOM Changes</option>
                </select>
              </div>
            </div>
          </>
        );

      case 'CSRF':
        return (
          <>
            <div className="mb-3">
              <label className="form-label">Form Action URL</label>
              <input
                type="text"
                className="form-control"
                name="action"
                value={inputs.action || ''}
                onChange={handleInputChange}
                placeholder="https://victim.com/transfer"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Form Fields (HTML)</label>
              <textarea
                className="form-control"
                name="fields"
                value={inputs.fields || ''}
                onChange={handleInputChange}
                rows="3"
                placeholder="<input name='amount' value='1000'><input name='to' value='attacker'>"
              />
            </div>
          </>
        );

      default:
        return (
          <div className="alert alert-info">
            No additional inputs required for this exploit type
          </div>
        );
    }
  };

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header bg-primary text-white">
          <h2 className="mb-0">Advanced Web Exploit Tester</h2>
        </div>
        
        <div className="card-body">
          {/* Target URL */}
          <div className="mb-3">
            <label className="form-label">Target URL *</label>
            <input
              type="text"
              className="form-control"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com/vulnerable-page"
              required
            />
          </div>

          {/* Exploit Type Selection */}
          <div className="mb-3">
            <label className="form-label">Exploit Type *</label>
            <select
              className="form-select"
              value={exploitType}
              onChange={(e) => {
                setExploitType(e.target.value);
                setInputs({});
              }}
            >
              <option value="XSS">XSS (Cross-Site Scripting)</option>
              <option value="CSRF">CSRF (Cross-Site Request Forgery)</option>
              <option value="Clickjacking">Clickjacking</option>
              <option value="OpenRedirect">Open Redirect</option>
              <option value="FormHijacking">Form Hijacking</option>
              <option value="UIRedressing">UI Redressing</option>
              <option value="DOMClobbering">DOM Clobbering</option>
              <option value="FileUpload">File Upload</option>
              <option value="AuthenticationBypass">Authentication Bypass</option>
              <option value="IDOR">IDOR (Insecure Direct Object Reference)</option>
            </select>
          </div>

          {/* Dynamic Input Fields */}
          {renderInputFields()}

          {/* Bypass Options */}
          <div className="card mb-3">
            <div className="card-header">Security Bypass Options</div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="bypassCaptcha"
                      checked={bypassOptions.bypassCaptcha}
                      onChange={handleBypassChange}
                    />
                    <label className="form-check-label">Bypass CAPTCHA</label>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="bypassRateLimit"
                      checked={bypassOptions.bypassRateLimit}
                      onChange={handleBypassChange}
                    />
                    <label className="form-check-label">Bypass Rate Limits</label>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="bypassWAF"
                      checked={bypassOptions.bypassWAF}
                      onChange={handleBypassChange}
                    />
                    <label className="form-check-label">Bypass WAF</label>
                  </div>
                </div>
              </div>
              
              <div className="row mt-2">
                <div className="col-md-6">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="useProxy"
                      checked={bypassOptions.useProxy}
                      onChange={handleBypassChange}
                    />
                    <label className="form-check-label">Use Proxy</label>
                  </div>
                </div>
                <div className="col-md-6">
                  {bypassOptions.useProxy && (
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      name="proxyAddress"
                      value={bypassOptions.proxyAddress}
                      onChange={handleBypassChange}
                      placeholder="ip:port"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Debug Options */}
          <div className="card mb-3">
            <div className="card-header">Debug Options</div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="debugMode"
                      checked={debugOptions.debugMode}
                      onChange={handleDebugChange}
                    />
                    <label className="form-check-label">Debug Mode</label>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="captureScreenshot"
                      checked={debugOptions.captureScreenshot}
                      onChange={handleDebugChange}
                    />
                    <label className="form-check-label">Capture Screenshot</label>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="authorizedTesting"
                      checked={debugOptions.authorizedTesting}
                      onChange={handleDebugChange}
                    />
                    <label className="form-check-label">Authorized Testing</label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Execute Button */}
          <button
            className="btn btn-danger w-100 mb-3"
            onClick={executeExploit}
            disabled={isLoading || !targetUrl}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Executing...
              </>
            ) : (
              'Execute Exploit'
            )}
          </button>

          {/* Results */}
          {result && (
            <div className="card">
              <div className="card-header">Results (JSON Format)</div>
              <div className="card-body">
                <div className="alert alert-secondary">
                  <pre className="mb-0">{formatJson(result)}</pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NeweggExploit;
