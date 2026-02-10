import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { saveAs } from 'file-saver';
import { Document, Paragraph, TextRun, Packer } from 'docx';
import jsPDF from 'jspdf';

export default function REALCAPTURING() {
    const [targetUrl, setTargetUrl] = useState('');
    const [isCapturing, setIsCapturing] = useState(false);
    const [entries, setEntries] = useState([]);
    const [status, setStatus] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editData, setEditData] = useState({
        originalUrl: '',
        originalMethod: '',
        url: '',
        method: '',
        headers: {},
        postData: '',
        edited: false
    });
    const [newHeader, setNewHeader] = useState({ name: '', value: '' });
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [isExporting, setIsExporting] = useState(false);

    // Auto-refresh entries when enabled
    useEffect(() => {
        let interval;
        if (autoRefresh && isCapturing) {
            interval = setInterval(() => {
                getEntries();
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [autoRefresh, isCapturing]);

    const startCapture = async () => {
        try {
            const request = {
                targetUrl,
                captureRequestContent: true,
                captureResponseContent: true
            };
            
            await axios.post('http://localhost:8880/rest/api/real/capture/start', request);
            setIsCapturing(true);
            setStatus('Capture started successfully - All requests will be captured');
            setEntries([]);
            setSelectedEntry(null);
        } catch (error) {
            setStatus(`Error starting capture: ${error.message}`);
        }
    };

    const stopCapture = async () => {
        try {
            const response = await axios.get('http://localhost:8880/rest/api/real/capture/stop', {
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'network_capture.har');
            document.body.appendChild(link);
            link.click();
            link.remove();
            
            setIsCapturing(false);
            setAutoRefresh(false);
            setStatus('Capture stopped and downloaded (all requests)');
        } catch (error) {
            setStatus(`Error stopping capture: ${error.message}`);
        }
    };

    const getEntries = async () => {
        try {
            const response = await axios.get('http://localhost:8880/rest/api/real/capture/data');
            setEntries(response.data);
            setStatus(`Loaded ${response.data.length} requests`);
            if (response.data.length > 0 && !selectedEntry) {
                setSelectedEntry(response.data[0]);
            }
        } catch (error) {
            setStatus(`Error getting entries: ${error.message}`);
        }
    };

    const handleEditClick = () => {
        if (!selectedEntry) return;
        
        const headersObj = {};
        if (selectedEntry.requestHeaders) {
            selectedEntry.requestHeaders.split('\n').forEach(line => {
                const [name, ...values] = line.split(':');
                if (name && values.length > 0) {
                    headersObj[name.trim()] = values.join(':').trim();
                }
            });
        }
        
        setEditData({
            originalUrl: selectedEntry.requestUrl,
            originalMethod: selectedEntry.method,
            url: selectedEntry.requestUrl,
            method: selectedEntry.method,
            headers: headersObj,
            postData: selectedEntry.requestContent || '',
            edited: selectedEntry.edited || false
        });
        
        setShowEditModal(true);
    };

    const handleSaveEdit = async () => {
        try {
            const editPayload = {
                ...editData,
                edited: true
            };
            
            await axios.post('http://localhost:8880/rest/api/capture/edit', editPayload);
            setShowEditModal(false);
            getEntries();
            setStatus('Request edit saved successfully');
        } catch (error) {
            setStatus(`Error saving edit: ${error.message}`);
        }
    };

    const handleAddHeader = () => {
        if (newHeader.name && newHeader.value) {
            setEditData(prev => ({
                ...prev,
                headers: {
                    ...prev.headers,
                    [newHeader.name]: newHeader.value
                }
            }));
            setNewHeader({ name: '', value: '' });
        }
    };

    const handleRemoveHeader = (headerName) => {
        const newHeaders = { ...editData.headers };
        delete newHeaders[headerName];
        setEditData(prev => ({
            ...prev,
            headers: newHeaders
        }));
    };

    // Single request export functions
    const generateTxtFile = (entry) => {
        let content = `Request Details\n================\n`;
        content += `Method: ${entry.method}\n`;
        content += `URL: ${entry.requestUrl}\n\n`;
        content += `Request Headers:\n${entry.requestHeaders || 'No headers captured'}\n\n`;
        if (entry.method === 'POST') {
            content += `Request Body:\n${entry.requestContent || 'No request body captured'}\n\n`;
        }
        content += `\nResponse Details\n================\n`;
        content += `Status Code: ${entry.responseStatus}\n\n`;
        content += `Response Headers:\n${entry.responseHeaders || 'No headers captured'}\n\n`;
        content += `Response Body:\n${entry.responseContent || 'No response body captured'}\n`;
        return content;
    };

    const generateDocxFile = async (entry) => {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Request Details",
                                bold: true,
                                size: 28
                            })
                        ]
                    }),
                    new Paragraph(`Method: ${entry.method}`),
                    new Paragraph(`URL: ${entry.requestUrl}`),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Request Headers:",
                                bold: true
                            })
                        ]
                    }),
                    new Paragraph(entry.requestHeaders || 'No headers captured'),
                    entry.method === 'POST' ? new Paragraph({
                        children: [
                            new TextRun({
                                text: "Request Body:",
                                bold: true
                            })
                        ]
                    }) : null,
                    entry.method === 'POST' ? new Paragraph(entry.requestContent || 'No request body captured') : null,
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Response Details",
                                bold: true,
                                size: 28
                            })
                        ]
                    }),
                    new Paragraph(`Status Code: ${entry.responseStatus}`),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Response Headers:",
                                bold: true
                            })
                        ]
                    }),
                    new Paragraph(entry.responseHeaders || 'No headers captured'),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Response Body:",
                                bold: true
                            })
                        ]
                    }),
                    new Paragraph(entry.responseContent || 'No response body captured')
                ].filter(Boolean)
            }]
        });

        const blob = await Packer.toBlob(doc);
        return blob;
    };

    const generatePdfFile = (entry) => {
        const doc = new jsPDF();
        
        doc.setFontSize(16);
        doc.text("Request Details", 10, 10);
        doc.setFontSize(12);
        doc.text(`Method: ${entry.method}`, 10, 20);
        doc.text(`URL: ${entry.requestUrl}`, 10, 30);
        
        doc.text("Request Headers:", 10, 40);
        const requestHeaders = doc.splitTextToSize(entry.requestHeaders || 'No headers captured', 180);
        doc.text(requestHeaders, 10, 50);
        
        let yPosition = 50 + (requestHeaders.length * 7);
        if (entry.method === 'POST') {
            doc.text("Request Body:", 10, yPosition);
            const requestBody = doc.splitTextToSize(entry.requestContent || 'No request body captured', 180);
            doc.text(requestBody, 10, yPosition + 10);
            yPosition += 10 + (requestBody.length * 7);
        }
        
        doc.addPage();
        doc.setFontSize(16);
        doc.text("Response Details", 10, 10);
        doc.setFontSize(12);
        doc.text(`Status Code: ${entry.responseStatus}`, 10, 20);
        
        doc.text("Response Headers:", 10, 30);
        const responseHeaders = doc.splitTextToSize(entry.responseHeaders || 'No headers captured', 180);
        doc.text(responseHeaders, 10, 40);
        
        doc.text("Response Body:", 10, 40 + (responseHeaders.length * 7));
        const responseBody = doc.splitTextToSize(entry.responseContent || 'No response body captured', 180);
        doc.text(responseBody, 10, 50 + (responseHeaders.length * 7));
        
        return doc.output('blob');
    };

    const downloadAsTxt = () => {
        if (!selectedEntry) return;
        const content = generateTxtFile(selectedEntry);
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        saveAs(blob, `request_${selectedEntry.method}_${Date.now()}.txt`);
    };

    const downloadAsDocx = async () => {
        if (!selectedEntry) return;
        const blob = await generateDocxFile(selectedEntry);
        saveAs(blob, `request_${selectedEntry.method}_${Date.now()}.docx`);
    };

    const downloadAsPdf = () => {
        if (!selectedEntry) return;
        const blob = generatePdfFile(selectedEntry);
        saveAs(blob, `request_${selectedEntry.method}_${Date.now()}.pdf`);
    };

    // Bulk export functions
    const generateTxtForAllRequests = (allEntries) => {
        let content = `Network Capture Report - ${new Date().toLocaleString()}\n`;
        content += `Total Requests: ${allEntries.length}\n\n`;
        
        allEntries.forEach((entry, index) => {
            content += `=== Request #${index + 1} ===\n`;
            content += `Method: ${entry.method}\n`;
            content += `URL: ${entry.requestUrl}\n`;
            content += `Status: ${entry.responseStatus}\n`;
            content += `Time: ${entry.time}ms\n\n`;
            
            content += `Request Headers:\n${entry.requestHeaders || 'No headers captured'}\n\n`;
            
            if (entry.method === 'POST') {
                content += `Request Body:\n${entry.requestContent || 'No request body captured'}\n\n`;
            }
            
            content += `Response Headers:\n${entry.responseHeaders || 'No headers captured'}\n\n`;
            content += `Response Body:\n${entry.responseContent || 'No response body captured'}\n\n`;
            content += '='.repeat(80) + '\n\n';
        });
        return content;
    };

    const generateDocxForAllRequests = async (allEntries) => {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Network Capture Report",
                                bold: true,
                                size: 28
                            })
                        ],
                        spacing: { after: 400 }
                    }),
                    new Paragraph(`Generated: ${new Date().toLocaleString()}`),
                    new Paragraph(`Total Requests: ${allEntries.length}`),
                    ...allEntries.flatMap((entry, index) => [
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: `Request #${index + 1}`,
                                    bold: true,
                                    size: 24
                                })
                            ],
                            spacing: { before: 400 }
                        }),
                        new Paragraph(`Method: ${entry.method}`),
                        new Paragraph(`URL: ${entry.requestUrl}`),
                        new Paragraph(`Status: ${entry.responseStatus}`),
                        new Paragraph(`Time: ${entry.time}ms`),
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: "Request Headers:",
                                    bold: true
                                })
                            ]
                        }),
                        new Paragraph(entry.requestHeaders || 'No headers captured'),
                        entry.method === 'POST' ? new Paragraph({
                            children: [
                                new TextRun({
                                    text: "Request Body:",
                                    bold: true
                                })
                            ]
                        }) : null,
                        entry.method === 'POST' ? new Paragraph(entry.requestContent || 'No request body captured') : null,
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: "Response Headers:",
                                    bold: true
                                })
                            ]
                        }),
                        new Paragraph(entry.responseHeaders || 'No headers captured'),
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: "Response Body:",
                                    bold: true
                                })
                            ]
                        }),
                        new Paragraph(entry.responseContent || 'No response body captured'),
                        new Paragraph({
                            text: "=".repeat(60),
                            spacing: { after: 400 }
                        })
                    ].filter(Boolean))
                ]
            }]
        });

        return Packer.toBlob(doc);
    };

    const generatePdfForAllRequests = (allEntries) => {
        const doc = new jsPDF();
        
        // Title page
        doc.setFontSize(20);
        doc.text("Network Capture Report", 105, 40, { align: 'center' });
        doc.setFontSize(16);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 50, { align: 'center' });
        doc.text(`Total Requests: ${allEntries.length}`, 105, 60, { align: 'center' });
        doc.addPage();

        allEntries.forEach((entry, index) => {
            if (index > 0) {
                doc.addPage();
            }
            
            doc.setFontSize(16);
            doc.text(`Request #${index + 1}`, 10, 10);
            doc.setFontSize(12);
            doc.text(`Method: ${entry.method}`, 10, 20);
            doc.text(`URL: ${entry.requestUrl}`, 10, 30);
            doc.text(`Status: ${entry.responseStatus}`, 10, 40);
            doc.text(`Time: ${entry.time}ms`, 10, 50);
            
            doc.text("Request Headers:", 10, 60);
            const requestHeaders = doc.splitTextToSize(entry.requestHeaders || 'No headers captured', 180);
            doc.text(requestHeaders, 10, 70);
            
            let yPosition = 70 + (requestHeaders.length * 7);
            if (entry.method === 'POST') {
                doc.text("Request Body:", 10, yPosition);
                const requestBody = doc.splitTextToSize(entry.requestContent || 'No request body captured', 180);
                doc.text(requestBody, 10, yPosition + 10);
                yPosition += 10 + (requestBody.length * 7);
            }
            
            doc.text("Response Headers:", 10, yPosition);
            const responseHeaders = doc.splitTextToSize(entry.responseHeaders || 'No headers captured', 180);
            doc.text(responseHeaders, 10, yPosition + 10);
            yPosition += 10 + (responseHeaders.length * 7);
            
            doc.text("Response Body:", 10, yPosition);
            const responseBody = doc.splitTextToSize(entry.responseContent || 'No response body captured', 180);
            doc.text(responseBody, 10, yPosition + 10);
        });
        
        return doc.output('blob');
    };

    const downloadAllAsTxt = async () => {
        if (entries.length === 0) return;
        setIsExporting(true);
        try {
            const content = generateTxtForAllRequests(entries);
            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            saveAs(blob, `network_capture_${Date.now()}.txt`);
            setStatus(`Successfully exported ${entries.length} requests as TXT`);
        } catch (error) {
            setStatus(`Error exporting as TXT: ${error.message}`);
        } finally {
            setIsExporting(false);
        }
    };

    const downloadAllAsDocx = async () => {
        if (entries.length === 0) return;
        setIsExporting(true);
        try {
            const blob = await generateDocxForAllRequests(entries);
            saveAs(blob, `network_capture_${Date.now()}.docx`);
            setStatus(`Successfully exported ${entries.length} requests as DOCX`);
        } catch (error) {
            setStatus(`Error exporting as DOCX: ${error.message}`);
        } finally {
            setIsExporting(false);
        }
    };

    const downloadAllAsPdf = async () => {
        if (entries.length === 0) return;
        setIsExporting(true);
        try {
            const blob = generatePdfForAllRequests(entries);
            saveAs(blob, `network_capture_${Date.now()}.pdf`);
            setStatus(`Successfully exported ${entries.length} requests as PDF`);
        } catch (error) {
            setStatus(`Error exporting as PDF: ${error.message}`);
        } finally {
            setIsExporting(false);
        }
    };

    // Download buttons components
    const SingleDownloadButtons = () => (
        <div className="d-flex gap-2 mb-3">
            <button
                className={`btn btn-outline-primary ${!selectedEntry ? 'disabled' : ''}`}
                onClick={downloadAsTxt}
                disabled={!selectedEntry || isExporting}
                title="Download as TXT"
            >
                <i className="bi bi-file-earmark-text"></i> TXT
            </button>
            <button
                className={`btn btn-outline-primary ${!selectedEntry ? 'disabled' : ''}`}
                onClick={downloadAsDocx}
                disabled={!selectedEntry || isExporting}
                title="Download as DOCX"
            >
                <i className="bi bi-file-earmark-word"></i> DOCX
            </button>
            <button
                className={`btn btn-outline-primary ${!selectedEntry ? 'disabled' : ''}`}
                onClick={downloadAsPdf}
                disabled={!selectedEntry || isExporting}
                title="Download as PDF"
            >
                <i className="bi bi-file-earmark-pdf"></i> PDF
            </button>
        </div>
    );

    const BulkDownloadButtons = () => (
        <div className="dropdown d-inline-block ms-2">
            <button 
                className="btn btn-outline-secondary dropdown-toggle" 
                type="button" 
                id="bulkDownloadDropdown" 
                data-bs-toggle="dropdown" 
                aria-expanded="false"
                disabled={entries.length === 0 || isExporting}
            >
                {isExporting ? (
                    <>
                        <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                        Exporting...
                    </>
                ) : (
                    <>
                        <i className="bi bi-download"></i> Export All
                    </>
                )}
            </button>
            <ul className="dropdown-menu" aria-labelledby="bulkDownloadDropdown">
                <li>
                    <button 
                        className="dropdown-item" 
                        onClick={downloadAllAsTxt}
                        disabled={entries.length === 0 || isExporting}
                    >
                        <i className="bi bi-file-earmark-text me-2"></i>All as TXT
                    </button>
                </li>
                <li>
                    <button 
                        className="dropdown-item" 
                        onClick={downloadAllAsDocx}
                        disabled={entries.length === 0 || isExporting}
                    >
                        <i className="bi bi-file-earmark-word me-2"></i>All as DOCX
                    </button>
                </li>
                <li>
                    <button 
                        className="dropdown-item" 
                        onClick={downloadAllAsPdf}
                        disabled={entries.length === 0 || isExporting}
                    >
                        <i className="bi bi-file-earmark-pdf me-2"></i>All as PDF
                    </button>
                </li>
            </ul>
        </div>
    );

    const ActionButtons = () => (
        <div className="d-flex gap-3 mb-4 flex-wrap align-items-center">
            <button
                className={`btn ${isCapturing ? 'btn-secondary disabled' : 'btn-success'}`}
                onClick={startCapture}
                disabled={isCapturing || isExporting}
            >
                Start Capture
            </button>
            <button
                className={`btn ${!isCapturing ? 'btn-secondary disabled' : 'btn-danger'}`}
                onClick={stopCapture}
                disabled={!isCapturing || isExporting}
            >
                Stop & Download HAR
            </button>
            <button
                className={`btn ${!isCapturing ? 'btn-secondary disabled' : 'btn-info'}`}
                onClick={getEntries}
                disabled={!isCapturing || isExporting}
            >
                View Requests
            </button>
            <button
                className={`btn ${!isCapturing || !selectedEntry ? 'btn-secondary disabled' : 'btn-warning'}`}
                onClick={handleEditClick}
                disabled={!isCapturing || !selectedEntry || isExporting}
            >
                Edit Request
            </button>
            <BulkDownloadButtons />
            <div className="form-check form-switch">
                <input
                    className="form-check-input"
                    type="checkbox"
                    id="autoRefresh"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    disabled={!isCapturing || isExporting}
                />
                <label className="form-check-label" htmlFor="autoRefresh">
                    Auto-refresh
                </label>
            </div>
        </div>
    );

    return (
        <div className="container mt-5">
            <div className="card shadow">
                <div className="card-header bg-primary text-white">
                    <h3 className="mb-0">Advanced Network Capture Tool</h3>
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
                                    disabled={isExporting}
                                />
                                <small className="text-muted">All requests will be captured</small>
                            </div>
                        </div>
                    </div>

                    <ActionButtons />

                    {status && (
                        <div className={`alert ${status.includes('Error') ? 'alert-danger' : 'alert-info'}`}>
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
                                                <th>Method</th>
                                                <th>URL</th>
                                                <th>Status</th>
                                                <th>Time</th>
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
                                                    <td>
                                                        <span className={`badge ${
                                                            entry.method === 'GET' ? 'bg-primary' : 
                                                            entry.method === 'POST' ? 'bg-success' : 
                                                            'bg-secondary'
                                                        }`}>
                                                            {entry.method}
                                                        </span>
                                                        {entry.edited && <span className="badge bg-warning ms-1">Edited</span>}
                                                    </td>
                                                    <td className="text-truncate" style={{maxWidth: '150px'}}>
                                                        {entry.requestUrl}
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${
                                                            entry.responseStatus >= 200 && entry.responseStatus < 300 ? 'bg-success' :
                                                            entry.responseStatus >= 300 && entry.responseStatus < 400 ? 'bg-info' :
                                                            entry.responseStatus >= 400 && entry.responseStatus < 500 ? 'bg-warning' :
                                                            'bg-danger'
                                                        }`}>
                                                            {entry.responseStatus}
                                                        </span>
                                                    </td>
                                                    <td>{entry.time}ms</td>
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
                                            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                                                <h5 className="mb-0">Request Details</h5>
                                                {selectedEntry.edited && (
                                                    <span className="badge bg-warning">Edited</span>
                                                )}
                                            </div>
                                            <div className="card-body">
                                                <h6>Method</h6>
                                                <p>
                                                    <span className={`badge ${
                                                        selectedEntry.method === 'GET' ? 'bg-primary' : 
                                                        selectedEntry.method === 'POST' ? 'bg-success' : 
                                                        'bg-secondary'
                                                    }`}>
                                                        {selectedEntry.method}
                                                    </span>
                                                </p>
                                                
                                                <h6>URL</h6>
                                                <p className="text-break">{selectedEntry.requestUrl}</p>
                                                
                                                <h6 className="mt-3">Request Headers</h6>
                                                <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                    {selectedEntry.requestHeaders || 'No headers captured'}
                                                </pre>
                                                
                                                {selectedEntry.method === 'POST' && (
                                                    <>
                                                        <h6 className="mt-3">Request Body</h6>
                                                        <pre className="bg-light p-2 rounded" style={{maxHeight: '200px', overflowY: 'auto'}}>
                                                            {selectedEntry.requestContent || 'No request body captured'}
                                                        </pre>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="card">
                                            <div className="card-header bg-dark text-white">
                                                <h5 className="mb-0">Response Details</h5>
                                            </div>
                                            <div className="card-body">
                                                <h6>Status Code</h6>
                                                <p>
                                                    <span className={`badge ${
                                                        selectedEntry.responseStatus >= 200 && selectedEntry.responseStatus < 300 ? 'bg-success' :
                                                        selectedEntry.responseStatus >= 300 && selectedEntry.responseStatus < 400 ? 'bg-info' :
                                                        selectedEntry.responseStatus >= 400 && selectedEntry.responseStatus < 500 ? 'bg-warning' :
                                                        'bg-danger'
                                                    }`}>
                                                        {selectedEntry.responseStatus}
                                                    </span>
                                                </p>
                                                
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

                                        <div className="mt-3">
                                            <h5>Download This Request</h5>
                                            <SingleDownloadButtons />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Bulk Export Section */}
                    {entries.length > 0 && (
                        <div className="mt-4">
                            <div className="card">
                                <div className="card-header bg-dark text-white">
                                    <h5 className="mb-0">Export All Captured Requests</h5>
                                </div>
                                <div className="card-body">
                                    <div className="d-flex gap-3">
                                        <button
                                            className="btn btn-primary"
                                            onClick={downloadAllAsTxt}
                                            disabled={isExporting}
                                        >
                                            {isExporting ? (
                                                <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                            ) : (
                                                <i className="bi bi-file-earmark-text me-1"></i>
                                            )}
                                            Export All as TXT
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={downloadAllAsDocx}
                                            disabled={isExporting}
                                        >
                                            {isExporting ? (
                                                <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                            ) : (
                                                <i className="bi bi-file-earmark-word me-1"></i>
                                            )}
                                            Export All as DOCX
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={downloadAllAsPdf}
                                            disabled={isExporting}
                                        >
                                            {isExporting ? (
                                                <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                            ) : (
                                                <i className="bi bi-file-earmark-pdf me-1"></i>
                                            )}
                                            Export All as PDF
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Request Modal */}
            <div className={`modal fade ${showEditModal ? 'show d-block' : ''}`} tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                <div className="modal-dialog modal-lg">
                    <div className="modal-content">
                        <div className="modal-header bg-dark text-white">
                            <h5 className="modal-title">Edit Request</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
                        </div>
                        <div className="modal-body">
                            <ul className="nav nav-tabs mb-3">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'basic' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('basic')}
                                    >
                                        Basic
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'headers' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('headers')}
                                    >
                                        Headers
                                    </button>
                                </li>
                            </ul>
                            
                            {activeTab === 'basic' && (
                                <div>
                                    <div className="mb-3">
                                        <label className="form-label">URL</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editData.url}
                                            onChange={(e) => setEditData({...editData, url: e.target.value})}
                                        />
                                    </div>
                                    
                                    <div className="mb-3">
                                        <label className="form-label">Method</label>
                                        <select
                                            className="form-select"
                                            value={editData.method}
                                            onChange={(e) => setEditData({...editData, method: e.target.value})}
                                        >
                                            <option value="GET">GET</option>
                                            <option value="POST">POST</option>
                                            <option value="PUT">PUT</option>
                                            <option value="DELETE">DELETE</option>
                                            <option value="PATCH">PATCH</option>
                                        </select>
                                    </div>
                                    
                                    {editData.method === 'POST' && (
                                        <div className="mb-3">
                                            <label className="form-label">Request Body</label>
                                            <textarea
                                                className="form-control"
                                                rows={5}
                                                value={editData.postData}
                                                onChange={(e) => setEditData({...editData, postData: e.target.value})}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {activeTab === 'headers' && (
                                <div>
                                    <div className="mb-3">
                                        <h6>Current Headers</h6>
                                        {Object.entries(editData.headers).length > 0 ? (
                                            <div className="table-responsive">
                                                <table className="table table-sm">
                                                    <thead>
                                                        <tr>
                                                            <th>Name</th>
                                                            <th>Value</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {Object.entries(editData.headers).map(([name, value]) => (
                                                            <tr key={name}>
                                                                <td>{name}</td>
                                                                <td className="text-truncate" style={{maxWidth: '200px'}}>{value}</td>
                                                                <td>
                                                                    <button 
                                                                        className="btn btn-sm btn-danger"
                                                                        onClick={() => handleRemoveHeader(name)}
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <p>No headers defined</p>
                                        )}
                                    </div>
                                    
                                    <div className="border-top pt-3">
                                        <h6>Add New Header</h6>
                                        <div className="row g-2">
                                            <div className="col-md-5">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Header name"
                                                    value={newHeader.name}
                                                    onChange={(e) => setNewHeader({...newHeader, name: e.target.value})}
                                                />
                                            </div>
                                            <div className="col-md-5">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Header value"
                                                    value={newHeader.value}
                                                    onChange={(e) => setNewHeader({...newHeader, value: e.target.value})}
                                                />
                                            </div>
                                            <div className="col-md-2">
                                                <button className="btn btn-primary w-100" onClick={handleAddHeader}>
                                                    Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-primary" onClick={handleSaveEdit}>
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}