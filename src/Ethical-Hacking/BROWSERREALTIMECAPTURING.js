import React, { useState } from 'react';
import axios from 'axios';

export default function BROWSERREALTIMECAPTURING(){
    const [targetUrl, setTargetUrl] = useState('');
    const [isCapturing, setIsCapturing] = useState(false);
    const [entries, setEntries] = useState([]);
    const [status, setStatus] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);

    const startCapture = async () => {
        try {
            const request = {
                targetUrl,
                captureRequestContent: true,
                captureResponseContent: true
            };
            
            await axios.post('http://localhost:8880/rest/api/capture/start', request);
            setIsCapturing(true);
            setStatus('Capture started successfully - Only POST requests will be captured');
            setEntries([]);
            setSelectedEntry(null);
        } catch (error) {
            setStatus(`Error starting capture: ${error.message}`);
        }
    };

    const stopCapture = async () => {
        try {
            const response = await axios.get('http://localhost:8880/rest/api/capture/stop', {
                responseType: 'blob'
            });
            
            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'post_requests_capture.har');
            document.body.appendChild(link);
            link.click();
            link.remove();
            
            setIsCapturing(false);
            setStatus('Capture stopped and downloaded (POST requests only)');
        } catch (error) {
            setStatus(`Error stopping capture: ${error.message}`);
        }
    };

    const getEntries = async () => {
        try {
            const response = await axios.get('http://localhost:8880/rest/api/capture/entries');
            setEntries(response.data);
            setStatus(`Loaded ${response.data.length} POST requests`);
            if (response.data.length > 0) {
                setSelectedEntry(response.data[0]);
            }
        } catch (error) {
            setStatus(`Error getting entries: ${error.message}`);
        }
    };

    return (
        <div className="container mt-5">
            <div className="card shadow">
                <div className="card-header bg-primary text-white">
                    <h3 className="mb-0">POST Request Capture Tool</h3>
                </div>
                <div className="card-body">
                    <div className="row mb-4">
                        <div className="col-md-12">
                            <div className="form-group">
                                <label htmlFor="targetUrl" className="form-label">Target URL</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="targetUrl"
                                    value={targetUrl}
                                    onChange={(e) => setTargetUrl(e.target.value)}
                                    placeholder="https://example.com"
                                />
                                <small className="text-muted">Only POST requests will be captured</small>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex gap-3 mb-4">
                        <button
                            className={`btn ${isCapturing ? 'btn-secondary disabled' : 'btn-success'}`}
                            onClick={startCapture}
                            disabled={isCapturing}
                        >
                            Start Capture
                        </button>
                        <button
                            className={`btn ${!isCapturing ? 'btn-secondary disabled' : 'btn-danger'}`}
                            onClick={stopCapture}
                            disabled={!isCapturing}
                        >
                            Stop & Download HAR
                        </button>
                        <button
                            className={`btn ${!isCapturing ? 'btn-secondary disabled' : 'btn-info'}`}
                            onClick={getEntries}
                            disabled={!isCapturing}
                        >
                            View POST Requests
                        </button>
                    </div>

                    {status && (
                        <div className="alert alert-info">
                            {status}
                        </div>
                    )}

                    {entries.length > 0 && (
                        <div className="row mt-4">
                            <div className="col-md-4">
                                <div className="table-responsive" style={{maxHeight: '500px', overflowY: 'auto'}}>
                                    <table className="table table-striped table-hover">
                                        <thead className="table-dark">
                                            <tr>
                                                <th>URL</th>
                                                <th>Status</th>
                                                <th>Time (ms)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {entries.map((entry, index) => (
                                                <tr 
                                                    key={index} 
                                                    className={selectedEntry === entry ? 'table-active' : ''}
                                                    onClick={() => setSelectedEntry(entry)}
                                                    style={{cursor: 'pointer'}}
                                                >
                                                    <td className="text-truncate" style={{maxWidth: '150px'}}>
                                                        {entry.requestUrl}
                                                    </td>
                                                    <td>{entry.responseStatus}</td>
                                                    <td>{entry.time}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="col-md-8">
                                {selectedEntry && (
                                    <div>
                                        <div className="card mb-3">
                                            <div className="card-header bg-dark text-white">
                                                <h5 className="mb-0">Request Details</h5>
                                            </div>
                                            <div className="card-body">
                                                <h6>URL</h6>
                                                <p className="text-break">{selectedEntry.requestUrl}</p>
                                                
                                                <h6 className="mt-3">Request Headers</h6>
                                                <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                    {selectedEntry.requestHeaders || 'No headers captured'}
                                                </pre>
                                                
                                                <h6 className="mt-3">Request Body</h6>
                                                <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                    {selectedEntry.requestContent || 'No request body captured'}
                                                </pre>
                                            </div>
                                        </div>
                                        
                                        <div className="card">
                                            <div className="card-header bg-dark text-white">
                                                <h5 className="mb-0">Response Details</h5>
                                            </div>
                                            <div className="card-body">
                                                <h6>Status Code</h6>
                                                <p>{selectedEntry.responseStatus}</p>
                                                
                                                <h6 className="mt-3">Response Headers</h6>
                                                <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                    {selectedEntry.responseHeaders || 'No headers captured'}
                                                </pre>
                                                
                                                <h6 className="mt-3">Response Body</h6>
                                                <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                    {selectedEntry.responseContent || 'No response body captured'}
                                                </pre>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

