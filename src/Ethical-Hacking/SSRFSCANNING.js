
import React, { useState} from 'react';

export default function SSRFSCANNING() {
  const [scanRequest, setScanRequest] = useState({
    url: '',
    method: 'GET',
    body: '',
    payloads: [],
    customPayloads: '',
    contentType: 'application/json',
    useBypass: false,
    timeout: 5000
  });
  const [activeTab, setActiveTab] = useState('scan');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [headers, setHeaders] = useState([
    { key: 'X-Forwarded-Host', value: 'internal.aws.local', enabled: true },
    { key: 'X-Original-URL', value: '/admin', enabled: true }
  ]);

  // Predefined payload sets
  const payloadPresets = {
    basic: [
      'http://127.0.0.1',
      'http://localhost',
      'http://169.254.169.254/latest/meta-data/'
    ],
    advanced: [
      'http://2130706433', // Decimal IP
      'http://0x7f000001', // Hex IP
      'http://[::ffff:127.0.0.1]' // IPv6
    ],
    cloud: [
      'http://metadata.google.internal/computeMetadata/v1/',
      'http://169.254.169.254/latest/user-data',
      'http://metadata.nic.google.internal/'
    ]
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setScanRequest(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleHeaderChange = (index, field, value) => {
    const updatedHeaders = [...headers];
    updatedHeaders[index][field] = value;
    setHeaders(updatedHeaders);
  };

  const toggleHeader = (index) => {
    const updatedHeaders = [...headers];
    updatedHeaders[index].enabled = !updatedHeaders[index].enabled;
    setHeaders(updatedHeaders);
  };

  const addNewHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const removeHeader = (index) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const loadPayloadPreset = (preset) => {
    setScanRequest(prev => ({
      ...prev,
      payloads: payloadPresets[preset]
    }));
  };

  const handleCustomPayloads = () => {
    const lines = scanRequest.customPayloads.split(/\r?\n/).filter(Boolean);
    setScanRequest(prev => ({
      ...prev,
      payloads: lines
    }));
  };

  const handleSubmit = async () => {
    if (!scanRequest.url || scanRequest.payloads.length === 0) {
      setError('Please provide a URL and at least one payload.');
      return;
    }

    setLoading(true);
    setError('');
    setResponse('');

    let results = '';

    for (let payload of scanRequest.payloads) {
      try {
        const requestData = {
          ...scanRequest,
          payload,
          headers: headers.reduce((acc, header) => {
            if (header.enabled && header.key) {
              acc[header.key] = header.value;
            }
            return acc;
          }, {})
        };

        const endpoint = scanRequest.useBypass ? 'bypass-scan' : activeTab;
        const res = await fetch(`http://localhost:8880/rest/api/ssrf/${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData)
        });

        const data = await res.text();
        results += `=== Payload: ${payload} ===\n${data}\n\n`;
      } catch (err) {
        results += `=== Payload: ${payload} ===\nError: ${err.message}\n\n`;
      }
    }

    setResponse(results);
    setLoading(false);
  };

  const formatResponse = (text) => {
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text;
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Advanced SSRF Vulnerability Tester</h2>

      <ul className="nav nav-tabs mb-4">
        {['scan', 'fuzz', 'bypass'].map((tab) => (
          <li className="nav-item" key={tab}>
            <button
              className={`nav-link ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h5 className="mb-0">Scan Configuration</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Target URL</label>
                <input
                  type="text"
                  className="form-control"
                  name="url"
                  value={scanRequest.url}
                  onChange={handleInputChange}
                  placeholder="https://target.com/api/endpoint"
                />
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">HTTP Method</label>
                  <select
                    className="form-select"
                    name="method"
                    value={scanRequest.method}
                    onChange={handleInputChange}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Content Type</label>
                  <select
                    className="form-select"
                    name="contentType"
                    value={scanRequest.contentType}
                    onChange={handleInputChange}
                  >
                    <option value="application/json">JSON</option>
                    <option value="application/xml">XML</option>
                    <option value="text/plain">Text</option>
                  </select>
                </div>
              </div>

              {scanRequest.method !== 'GET' && (
                <div className="mb-3">
                  <label className="form-label">Request Body</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    name="body"
                    value={scanRequest.body}
                    onChange={handleInputChange}
                    placeholder='{"param":"value"}'
                  />
                </div>
              )}

              <div className="mb-3 form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="useBypass"
                  checked={scanRequest.useBypass}
                  onChange={(e) => setScanRequest(prev => ({
                    ...prev,
                    useBypass: e.target.checked
                  }))}
                />
                <label className="form-check-label" htmlFor="useBypass">
                  Use Bypass Techniques
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h5 className="mb-0">Custom Headers</h5>
            </div>
            <div className="card-body">
              {headers.map((header, index) => (
                <div key={index} className="row mb-2 align-items-center">
                  <div className="col-md-1">
                    <input
                      type="checkbox"
                      checked={header.enabled}
                      onChange={() => toggleHeader(index)}
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control"
                      value={header.key}
                      onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                      placeholder="Header name"
                    />
                  </div>
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control"
                      value={header.value}
                      onChange={(e) => handleHeaderChange(index, 'value', e.target.value)}
                      placeholder="Header value"
                    />
                  </div>
                  <div className="col-md-2">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeHeader(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="btn btn-sm btn-outline-primary mt-2"
                onClick={addNewHeader}
              >
                Add Header
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">Payload Configuration</h5>
        </div>
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label">Load Payload Preset:</label>
            <div className="btn-group mb-3">
              <button
                className="btn btn-outline-secondary"
                onClick={() => loadPayloadPreset('basic')}
              >
                Basic
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={() => loadPayloadPreset('advanced')}
              >
                Advanced
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={() => loadPayloadPreset('cloud')}
              >
                Cloud Metadata
              </button>
            </div>

            <label className="form-label">Upload Payload Wordlist:</label>
            <input
              type="file"
              className="form-control mb-3"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  file.text().then((text) => {
                    const lines = text.split(/\r?\n/).filter(Boolean);
                    setScanRequest(prev => ({
                      ...prev,
                      payloads: lines
                    }));
                  });
                }
              }}
            />

            <label className="form-label">Or paste custom payloads (one per line):</label>
            <textarea
              className="form-control mb-2"
              rows="5"
              name="customPayloads"
              value={scanRequest.customPayloads}
              onChange={handleInputChange}
              placeholder="http://169.254.169.254\nhttp://localhost:8080\n..."
            />
            <button
              className="btn btn-outline-secondary"
              onClick={handleCustomPayloads}
            >
              Load Payloads from Text
            </button>
          </div>

          <div className="mb-3">
            <label className="form-label">Selected Payloads ({scanRequest.payloads.length}):</label>
            <div className="payload-preview">
              {scanRequest.payloads.length > 0 ? (
                <ul className="list-group">
                  {scanRequest.payloads.slice(0, 5).map((payload, i) => (
                    <li key={i} className="list-group-item small">
                      {payload}
                    </li>
                  ))}
                  {scanRequest.payloads.length > 5 && (
                    <li className="list-group-item small text-muted">
                      + {scanRequest.payloads.length - 5} more payloads...
                    </li>
                  )}
                </ul>
              ) : (
                <div className="alert alert-warning">No payloads loaded</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mb-4">
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={loading || scanRequest.payloads.length === 0}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Testing {scanRequest.payloads.length} Payloads...
            </>
          ) : (
            `Start ${scanRequest.useBypass ? 'Bypass ' : ''}Scan`
          )}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      )}

      {response && (
        <div className="card mt-4">
          <div className="card-header bg-light">
            <h5 className="mb-0">Scan Results</h5>
          </div>
          <div className="card-body">
            <pre style={{ whiteSpace: 'pre-wrap' }}>{formatResponse(response)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}