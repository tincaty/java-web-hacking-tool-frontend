import React, { useState } from 'react';
import axios from 'axios';

const SQLScanner = () => {
    const [scanRequest, setScanRequest] = useState({
        url: '',
        parameters: { id: '' },
        httpMethod: 'GET',
        testErrorBased: true,
        testBooleanBased: true,
        testTimeBased: true,
        testUnionBased: true,
        testStackedQueries: false,
        attemptWafBypass: true,
        attemptDataExtraction: true,
        disableSSLVerification: false,
        customHeaders: {
            'User-Agent': 'SQLInjectionScanner/1.0'
        }
    });
    
    const [scanResult, setScanResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [customHeaderKey, setCustomHeaderKey] = useState('');
    const [customHeaderValue, setCustomHeaderValue] = useState('');

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setScanRequest(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleParameterChange = (e) => {
        const { value } = e.target;
        setScanRequest(prev => ({
            ...prev,
            parameters: { [value]: '' }
        }));
    };

    const handleHeaderAdd = () => {
        if (customHeaderKey && customHeaderValue) {
            setScanRequest(prev => ({
                ...prev,
                customHeaders: {
                    ...prev.customHeaders,
                    [customHeaderKey]: customHeaderValue
                }
            }));
            setCustomHeaderKey('');
            setCustomHeaderValue('');
        }
    };

    const handleHeaderRemove = (key) => {
        const newHeaders = { ...scanRequest.customHeaders };
        delete newHeaders[key];
        setScanRequest(prev => ({
            ...prev,
            customHeaders: newHeaders
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setScanResult(null);
        
        try {
            const response = await axios.post('http://localhost:8880/rest/api/sqli-test/test', scanRequest);
            setScanResult(response.data);
        } catch (err) {
            setError(err.response?.data?.errorMessage || 
                   err.message || 
                   'An error occurred during the scan');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    return (
        <div className="container mt-4 mb-4">
            <h1 className="text-primary font-weight-bold mb-4">
                <i className="fas fa-shield-alt mr-2"></i>
                Advanced SQL Injection Scanner
            </h1>
            
            <div className="card shadow-sm mb-4">
                <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                        <div className="row mb-3">
                            <div className="col-md-8">
                                <div className="form-group">
                                    <label htmlFor="url">Target URL</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="url"
                                        name="url"
                                        value={scanRequest.url}
                                        onChange={handleInputChange}
                                        placeholder="https://example.com/page.php?id=1"
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-2">
                                <div className="form-group">
                                    <label htmlFor="parameter">Parameter</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="parameter"
                                        name="parameter"
                                        value={Object.keys(scanRequest.parameters)[0] || ''}
                                        onChange={handleParameterChange}
                                        placeholder="id"
                                    />
                                </div>
                            </div>
                            
                            <div className="col-md-2">
                                <div className="form-group">
                                    <label htmlFor="httpMethod">Method</label>
                                    <select
                                        className="form-control"
                                        id="httpMethod"
                                        name="httpMethod"
                                        value={scanRequest.httpMethod}
                                        onChange={handleInputChange}
                                    >
                                        <option value="GET">GET</option>
                                        <option value="POST">POST</option>
                                        <option value="PUT">PUT</option>
                                        <option value="DELETE">DELETE</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <hr className="my-3" />
                        <h5 className="mb-3">
                            <i className="fas fa-code mr-2"></i>
                            Test Options
                        </h5>
                        
                        <div className="row mb-3">
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="testErrorBased"
                                        name="testErrorBased"
                                        checked={scanRequest.testErrorBased}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="testErrorBased">Error-based</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="testBooleanBased"
                                        name="testBooleanBased"
                                        checked={scanRequest.testBooleanBased}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="testBooleanBased">Boolean-based</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="testTimeBased"
                                        name="testTimeBased"
                                        checked={scanRequest.testTimeBased}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="testTimeBased">Time-based</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="testUnionBased"
                                        name="testUnionBased"
                                        checked={scanRequest.testUnionBased}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="testUnionBased">UNION-based</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="testStackedQueries"
                                        name="testStackedQueries"
                                        checked={scanRequest.testStackedQueries}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="testStackedQueries">Stacked queries</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="attemptWafBypass"
                                        name="attemptWafBypass"
                                        checked={scanRequest.attemptWafBypass}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="attemptWafBypass">WAF bypass</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="attemptDataExtraction"
                                        name="attemptDataExtraction"
                                        checked={scanRequest.attemptDataExtraction}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="attemptDataExtraction">Data extraction</label>
                                </div>
                            </div>
                            <div className="col-6 col-sm-4 col-md-3">
                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="disableSSLVerification"
                                        name="disableSSLVerification"
                                        checked={scanRequest.disableSSLVerification}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="disableSSLVerification">
                                        <i className={`fas ${scanRequest.disableSSLVerification ? 'fa-lock-open' : 'fa-lock'} mr-1`}></i>
                                        Disable SSL
                                    </label>
                                </div>
                            </div>
                        </div>
                        
                        <hr className="my-3" />
                        <h5 className="mb-3">Custom Headers</h5>
                        
                        <div className="row align-items-center mb-3">
                            <div className="col-12 col-sm-5 mb-2 mb-sm-0">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Header Name"
                                    value={customHeaderKey}
                                    onChange={(e) => setCustomHeaderKey(e.target.value)}
                                />
                            </div>
                            <div className="col-12 col-sm-5 mb-2 mb-sm-0">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Header Value"
                                    value={customHeaderValue}
                                    onChange={(e) => setCustomHeaderValue(e.target.value)}
                                />
                            </div>
                            <div className="col-12 col-sm-2">
                                <button 
                                    type="button"
                                    className="btn btn-primary btn-block"
                                    onClick={handleHeaderAdd}
                                >
                                    Add
                                </button>
                            </div>
                        </div>
                        
                        <div className="d-flex flex-wrap gap-1 mb-3">
                            {Object.entries(scanRequest.customHeaders).map(([key, value]) => (
                                <div key={key} className="badge badge-pill badge-light border">
                                    {`${key}: ${value}`}
                                    <button 
                                        type="button"
                                        className="close ml-1"
                                        onClick={() => handleHeaderRemove(key)}
                                    >
                                        <span>&times;</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                        
                        <button
                            type="submit"
                            className="btn btn-primary btn-block py-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                                    Scanning...
                                </>
                            ) : 'Start Scan'}
                        </button>
                    </form>
                </div>
            </div>
            
            {error && (
                <div className="alert alert-danger mb-4">
                    {error}
                </div>
            )}
            
            {scanResult && (
                <div className="card shadow-sm">
                    <div className="card-body p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h2 className="font-weight-bold mb-0">Scan Results</h2>
                            <div className="text-muted small">
                                Scanned at: {formatDate(scanResult.startTime)}
                            </div>
                        </div>
                        
                        <div className={`alert ${scanResult.vulnerable ? 'alert-danger' : 'alert-success'} mb-4`}>
                            <h4 className="alert-heading">
                                {scanResult.vulnerable ? (
                                    <>
                                        <i className="fas fa-exclamation-triangle mr-2"></i>
                                        VULNERABLE to SQL Injection
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-check-circle mr-2"></i>
                                        No SQL Injection vulnerabilities detected
                                    </>
                                )}
                            </h4>
                            {scanResult.dbms && (
                                <div className="mb-0">
                                    <strong>DBMS Identified:</strong> {scanResult.dbms}
                                </div>
                            )}
                        </div>

                        <div className="row">
                            <div className="col-md-6">
                                <div className="card mb-4">
                                    <div className="card-header bg-light">
                                        <h5 className="mb-0">Scan Details</h5>
                                    </div>
                                    <div className="card-body">
                                        <div className="mb-3">
                                            <h6>URL Tested:</h6>
                                            <div className="p-2 bg-light rounded">
                                                <code>{scanRequest.url}</code>
                                            </div>
                                        </div>
                                        
                                        <div className="mb-3">
                                            <h6>Parameter Tested:</h6>
                                            <div className="p-2 bg-light rounded">
                                                <code>{Object.keys(scanRequest.parameters)[0]}</code>
                                            </div>
                                        </div>
                                        
                                        <div className="mb-3">
                                            <h6>HTTP Method:</h6>
                                            <div className="p-2 bg-light rounded">
                                                <code>{scanRequest.httpMethod}</code>
                                            </div>
                                        </div>
                                        
                                        <div className="mb-3">
                                            <h6>Scan Duration:</h6>
                                            <div className="p-2 bg-light rounded">
                                                {scanResult.endTime && scanResult.startTime ? (
                                                    `${(new Date(scanResult.endTime) - new Date(scanResult.startTime)) / 1000} seconds`
                                                ) : 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                <div className="card mb-4">
                                    <div className="card-header bg-light">
                                        <h5 className="mb-0">Detection Summary</h5>
                                    </div>
                                    <div className="card-body">
                                        {scanResult.techniquesDetected && scanResult.techniquesDetected.size > 0 ? (
                                            <ul className="list-group">
                                                {Array.from(scanResult.techniquesDetected).map((tech, i) => (
                                                    <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                                                        {tech}
                                                        <span className="badge badge-danger badge-pill">Vulnerable</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <div className="alert alert-info mb-0">
                                                No SQL injection techniques detected
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {scanResult.successfulPayloads && scanResult.successfulPayloads.size > 0 && (
                            <div className="card mb-4">
                                <div className="card-header bg-light">
                                    <h5 className="mb-0">Successful Payloads</h5>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table table-sm table-bordered">
                                            <thead className="thead-dark">
                                                <tr>
                                                    <th>#</th>
                                                    <th>Payload</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Array.from(scanResult.successfulPayloads).map((payload, i) => (
                                                    <tr key={i}>
                                                        <td>{i + 1}</td>
                                                        <td className="font-monospace text-break">
                                                            <code>{payload}</code>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {scanResult.wafBypassTechniques && scanResult.wafBypassTechniques.size > 0 && (
                            <div className="card mb-4">
                                <div className="card-header bg-light">
                                    <h5 className="mb-0">WAF Bypass Techniques</h5>
                                </div>
                                <div className="card-body">
                                    <ul className="list-group">
                                        {Array.from(scanResult.wafBypassTechniques).map((tech, i) => (
                                            <li key={i} className="list-group-item">
                                                {tech}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                        
                        {scanResult.extractedData && Object.keys(scanResult.extractedData).length > 0 && (
                            <div className="card mb-4">
                                <div className="card-header bg-light">
                                    <h5 className="mb-0">Extracted Data</h5>
                                </div>
                                <div className="card-body">
                                    <div className="table-responsive">
                                        <table className="table table-sm table-bordered">
                                            <thead className="thead-dark">
                                                <tr>
                                                    <th>Data Type</th>
                                                    <th>Value</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Object.entries(scanResult.extractedData).map(([key, value], index) => (
                                                    <tr key={index}>
                                                        <td>{key}</td>
                                                        <td className="font-monospace text-break">
                                                            {value || <span className="text-muted">Not extracted</span>}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {scanResult.errorMessage && (
                            <div className="alert alert-warning">
                                <h5 className="alert-heading">Error Encountered</h5>
                                <p>{scanResult.errorMessage}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SQLScanner;