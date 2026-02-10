import React, { useState } from 'react';
import * as yup from "yup";
import { useFormik } from 'formik';

export default function SQLInjectionPanel() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [payloadType, setPayloadType] = useState('default');
    const [customPayload, setCustomPayload] = useState('{\n  "username": "test",\n  "password": "pass"\n}');
    const [formFields, setFormFields] = useState([
        { name: 'username', value: 'test' },
        { name: 'password', value: 'pass' }
    ]);

    const formik = useFormik({
        initialValues: {
            targetUrl: "",
            formType: "",
            httpMethod: "",
        },
        validationSchema: yup.object({
            targetUrl: yup.string()
                .url("Enter a valid URL")
                .required("Target URL is required"),
            formType: yup.string()
                .required("Form type is required"),
            httpMethod: yup.string()
                .when("formType", {
                    is: (val) => val && ["api", "restapi"].includes(val.toLowerCase()),
                    then: () => yup.string().required("HTTP Method is required"),
                    otherwise: () => yup.string()
                }),
        }),
        onSubmit: async (values) => {
            setLoading(true);
            setResults([]);
            
            try {
                // Prepare payload data
                let payloadData = {};
                if (isApiForm) {
                    if (payloadType === 'custom') {
                        try {
                            payloadData = JSON.parse(customPayload);
                        } catch (e) {
                            throw new Error("Invalid JSON payload: " + e.message);
                        }
                    } else {
                        // Convert form fields to object
                        payloadData = formFields.reduce((acc, field) => {
                            acc[field.name] = field.value;
                            return acc;
                        }, {});
                    }
                }

                const payload = {
                    targetUrl: values.targetUrl,
                    formType: values.formType,
                    ...(isApiForm && {
                        httpMethod: values.httpMethod,
                        payload: payloadData
                    })
                };

                const response = await fetch("http://localhost:8880/rest/sqlattack/scan", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    mode: 'cors',
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(
                        errorData.message || 
                        `HTTP error! Status: ${response.status}`
                    );
                }

                const data = await response.json();
                setResults(Array.isArray(data) ? data : [data]);
            } catch (error) {
                console.error("Submission error:", error);
                setResults([`[✖] Error: ${error.message}`]);
            } finally {
                setLoading(false);
            }
        }
    });

    const getResultColor = (line) => {
        if (typeof line !== 'string') return "";
        if (line.includes("[✔]")) return "text-success";
        if (line.includes("[⚠]")) return "text-warning";
        if (line.includes("[✖]")) return "text-danger";
        return "";
    };

    const isApiForm = ["api", "restapi"].includes(
        formik.values.formType?.toLowerCase() || ""
    );

    const addFormField = () => {
        setFormFields([...formFields, { name: '', value: '' }]);
    };

    const removeFormField = (index) => {
        const newFields = [...formFields];
        newFields.splice(index, 1);
        setFormFields(newFields);
    };

    const updateFormField = (index, field, value) => {
        const newFields = [...formFields];
        newFields[index][field] = value;
        setFormFields(newFields);
    };

    return (
        <div className="container py-4">
            <div className="row justify-content-center">
                <div className="col-lg-10 col-md-12">
                    <div className="card shadow border-0">
                        <div className="card-header bg-dark text-white">
                            <h4 className="mb-0 text-center" style={{ textShadow: "3px 3px 8px blue" }}>
                                🔐 Advanced SQL Injection Scanner
                            </h4>
                        </div>
                        <div className="card-body bg-light">
                            <form onSubmit={formik.handleSubmit} noValidate>
                                {/* Target URL Field */}
                                <div className="mb-3">
                                    <label htmlFor="targetUrl" className="form-label fw-semibold">
                                        🎯 Target URL
                                    </label>
                                    <input
                                        type="url"
                                        id="targetUrl"
                                        name="targetUrl"
                                        className={`form-control ${
                                            formik.touched.targetUrl && formik.errors.targetUrl ? 'is-invalid' : ''
                                        }`}
                                        value={formik.values.targetUrl}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder="https://example.com/login"
                                        disabled={loading}
                                    />
                                    {formik.touched.targetUrl && formik.errors.targetUrl && (
                                        <div className="invalid-feedback">{formik.errors.targetUrl}</div>
                                    )}
                                </div>

                                {/* Form Type Selector */}
                                <div className="mb-3">
                                    <label htmlFor="formType" className="form-label fw-semibold">
                                        📄 Form Type
                                    </label>
                                    <select
                                        id="formType"
                                        name="formType"
                                        className={`form-select ${
                                            formik.touched.formType && formik.errors.formType ? 'is-invalid' : ''
                                        }`}
                                        value={formik.values.formType}
                                        onChange={(e) => {
                                            formik.handleChange(e);
                                            // Reset payload type when form type changes
                                            setPayloadType('default');
                                        }}
                                        onBlur={formik.handleBlur}
                                        disabled={loading}
                                    >
                                        <option value="">-- Select Form Type --</option>
                                        <option value="login">Login Form</option>
                                        <option value="register">Registration Form</option>
                                        <option value="comment">Comment Form</option>
                                        <option value="search">Search Form</option>
                                        <option value="api">REST API</option>
                                        <option value="restapi">REST API (Alternative)</option>
                                    </select>
                                    {formik.touched.formType && formik.errors.formType && (
                                        <div className="invalid-feedback">{formik.errors.formType}</div>
                                    )}
                                </div>

                                {/* Conditional API Fields */}
                                {isApiForm && (
                                    <>
                                        <div className="mb-3">
                                            <label htmlFor="httpMethod" className="form-label fw-semibold">
                                                🌐 HTTP Method
                                            </label>
                                            <select
                                                id="httpMethod"
                                                name="httpMethod"
                                                className={`form-select ${
                                                    formik.touched.httpMethod && formik.errors.httpMethod ? 'is-invalid' : ''
                                                }`}
                                                value={formik.values.httpMethod}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                disabled={loading}
                                            >
                                                <option value="">-- Select Method --</option>
                                                <option value="GET">GET</option>
                                                <option value="POST">POST</option>
                                                <option value="PUT">PUT</option>
                                                <option value="JSON">JSON (POST)</option>
                                            </select>
                                            {formik.touched.httpMethod && formik.errors.httpMethod && (
                                                <div className="invalid-feedback">{formik.errors.httpMethod}</div>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                📦 Payload Configuration
                                            </label>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="payloadType"
                                                    id="defaultPayload"
                                                    checked={payloadType === 'default'}
                                                    onChange={() => setPayloadType('default')}
                                                    disabled={loading}
                                                />
                                                <label className="form-check-label" htmlFor="defaultPayload">
                                                    Default Fields
                                                </label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="payloadType"
                                                    id="customPayload"
                                                    checked={payloadType === 'custom'}
                                                    onChange={() => setPayloadType('custom')}
                                                    disabled={loading}
                                                />
                                                <label className="form-check-label" htmlFor="customPayload">
                                                    Custom JSON
                                                </label>
                                            </div>
                                        </div>

                                        {payloadType === 'default' ? (
                                            <div className="mb-3">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <label className="form-label fw-semibold">
                                                        🧾 Form Fields
                                                    </label>
                                                    <button 
                                                        type="button" 
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={addFormField}
                                                        disabled={loading}
                                                    >
                                                        + Add Field
                                                    </button>
                                                </div>
                                                
                                                {formFields.map((field, index) => (
                                                    <div key={index} className="row g-2 mb-2">
                                                        <div className="col-md-5">
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                placeholder="Field name"
                                                                value={field.name}
                                                                onChange={(e) => updateFormField(index, 'name', e.target.value)}
                                                                disabled={loading}
                                                            />
                                                        </div>
                                                        <div className="col-md-5">
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                placeholder="Field value"
                                                                value={field.value}
                                                                onChange={(e) => updateFormField(index, 'value', e.target.value)}
                                                                disabled={loading}
                                                            />
                                                        </div>
                                                        <div className="col-md-2">
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-danger w-100"
                                                                onClick={() => removeFormField(index)}
                                                                disabled={loading || formFields.length <= 1}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="form-text">
                                                    The first field will be used for SQL injection testing
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mb-3">
                                                <label htmlFor="customPayload" className="form-label fw-semibold">
                                                    📝 Custom JSON Payload
                                                </label>
                                                <textarea
                                                    id="customPayload"
                                                    className="form-control font-monospace"
                                                    rows="6"
                                                    value={customPayload}
                                                    onChange={(e) => setCustomPayload(e.target.value)}
                                                    disabled={loading}
                                                    style={{ fontSize: '0.9rem' }}
                                                />
                                                <div className="form-text">
                                                    Enter valid JSON. The first property will be used for SQL injection testing.
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                                
                                {/* Submit Button */}
                                <div className="d-grid mt-4">
                                    <button 
                                        type="submit" 
                                        className="btn btn-success btn-lg" 
                                        disabled={loading || !formik.isValid}
                                    >
                                        {loading ? (
                                            <>
                                                <span 
                                                    className="spinner-border spinner-border-sm me-2" 
                                                    role="status" 
                                                    aria-hidden="true"
                                                ></span>
                                                Running Tests...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-rocket me-2"></i>
                                                Launch Attack
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Results Display */}
                        {results.length > 0 && (
                            <div className="card-footer bg-white">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h5 className="fw-bold mb-0">📋 Test Results</h5>
                                    <button 
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => setResults([])}
                                    >
                                        Clear Results
                                    </button>
                                </div>
                                <div 
                                    className="alert alert-secondary p-3" 
                                    style={{ 
                                        whiteSpace: "pre-wrap", 
                                        maxHeight: "400px", 
                                        overflowY: "auto",
                                        fontFamily: "monospace",
                                        fontSize: "0.9rem"
                                    }}
                                >
                                    {results.map((line, idx) => (
                                        <div key={idx} className={`mb-1 ${getResultColor(line)}`}>
                                            {typeof line === 'string' ? line : JSON.stringify(line, null, 2)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}