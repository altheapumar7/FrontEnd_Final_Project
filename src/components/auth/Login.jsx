import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const validate = () => {
        let tempErrors = {};
        if (!username.trim()) tempErrors.username = "Username is required";
        if (!password) tempErrors.password = "Password is required";
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        setErrors({});
        try {
            const response = await API.post('/login', {
                username: username.trim(),
                password: password
            });
            localStorage.setItem('token', response.data.token);
            navigate('/dashboard');
        } catch (error) {
            if (error.response) {
                setErrors({ server: error.response.data.message || "Invalid credentials" });
            } else {
                setErrors({ server: "Server unreachable. Please check your connection." });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={pageStyle}>
            <div style={cardStyle}>

                {/* ── LEFT PANEL ── */}
                <div style={leftPanelStyle}>
                    <svg style={svgBgStyle} viewBox="0 0 420 560" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#f9c06a" />
                                <stop offset="45%" stopColor="#182846" />
                                <stop offset="100%" stopColor="#7c3aed" />
                            </linearGradient>
                            <linearGradient id="blobGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#a855f7" />
                                <stop offset="100%" stopColor="#7c3aed" />
                            </linearGradient>
                        </defs>
                        <rect width="420" height="560" fill="url(#bgGrad)" />
                        <ellipse className="blob1" cx="300" cy="150" rx="210" ry="230" fill="url(#blobGrad)" opacity="0.85" />
                        <ellipse className="blob2" cx="80" cy="420" rx="170" ry="155" fill="#6d28d9" opacity="0.55" />
                        <ellipse className="blob3" cx="350" cy="480" rx="120" ry="105" fill="#f9a8d4" opacity="0.25" />
                    </svg>
                    <div style={leftContentStyle}>
                        <p style={leftTaglineStyle}>Student Management System</p>
                        <h1 style={leftTitleStyle}>Welcome<br />Back!</h1>
                    </div>
                </div>

                {/* ── RIGHT PANEL ── */}
                <div style={rightPanelStyle}>
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={formTitleStyle}>Login</h2>
                        <p style={formSubtitleStyle}>Welcome back! Please login to your account.</p>
                    </div>

                    {errors.server && (
                        <div style={alertStyle}>
                            <AlertCircle size={15} style={{ flexShrink: 0 }} />
                            <span>{errors.server}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '1.1rem' }}>
                            <label style={labelStyle}>User Name</label>
                            <input
                                type="text"
                                className="login-field"
                                placeholder="username@gmail.com"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                style={{ ...fieldStyle, borderColor: errors.username ? '#f87171' : '#e2e8f0' }}
                            />
                            {errors.username && <span style={errorStyle}>{errors.username}</span>}
                        </div>

                        <div style={{ marginBottom: '1.6rem' }}>
                            <label style={labelStyle}>Password</label>
                            <input
                                type="password"
                                className="login-field"
                                placeholder="••••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                style={{ ...fieldStyle, borderColor: errors.password ? '#f87171' : '#e2e8f0' }}
                            />
                            {errors.password && <span style={errorStyle}>{errors.password}</span>}
                        </div>

                        <button
                            type="submit"
                            className="login-btn"
                            disabled={loading}
                            style={{ ...btnStyle, opacity: loading ? 0.75 : 1 }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={17} className="spin" />
                                    Verifying...
                                </>
                            ) : 'Login'}
                        </button>
                    </form>

                    <p style={footerStyle}>© 2026 Secure Portal System. All rights reserved.</p>
                </div>
            </div>

            <style>{`
                @keyframes b1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-20px,26px) scale(1.07)} }
                @keyframes b2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(16px,-18px) scale(1.05)} }
                @keyframes b3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-10px,14px) scale(1.04)} }
                @keyframes spin { to { transform: rotate(360deg); } }

                .blob1 { transform-origin: 300px 150px; animation: b1 8s ease-in-out infinite; }
                .blob2 { transform-origin: 80px 420px;  animation: b2 10s ease-in-out infinite; }
                .blob3 { transform-origin: 350px 480px; animation: b3 7s ease-in-out infinite; }
                .spin   { animation: spin 0.8s linear infinite; }

                .login-field:hover { border-color: #432b8d !important; }
                .login-field:focus { border-color: #1f0f3a !important; box-shadow: 0 0 0 3px rgba(124,58,237,0.1) !important; outline: none; }

                .login-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(124,58,237,0.42) !important; }
                .login-btn:active:not(:disabled) { transform: translateY(0) scale(0.98); }
            `}</style>
        </div>
    );
};

const pageStyle = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '100vh', width: '100vw',
    background: '#f0f0f5',
    fontFamily: "'Inter', system-ui, sans-serif",
};
const cardStyle = {
    display: 'flex',
    width: '860px',       // fixed width — dili mag-stretch
    height: '520px',      // fixed height — dili too tall, dili too short
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.14)',
    background: 'white',
};
const leftPanelStyle = {
    width: '340px', minWidth: '340px',
    position: 'relative', overflow: 'hidden',
    display: 'flex', alignItems: 'flex-end', padding: '2.5rem',
};
const svgBgStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
const leftContentStyle = { position: 'relative', zIndex: 2 };
const leftTaglineStyle = {
    margin: '0 0 10px', fontSize: '11px', fontWeight: 600,
    color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: '0.1em',
};
const leftTitleStyle = {
    margin: 0, fontSize: '44px', fontWeight: 800, color: 'white',
    lineHeight: 1.08, textShadow: '0 2px 16px rgba(0,0,0,0.15)',
};
const rightPanelStyle = {
    flex: 1,
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
    padding: '3rem 3rem',
    background: 'white',
};
const formTitleStyle = { margin: '0 0 5px', fontSize: '30px', fontWeight: 700, color: '#1e1b4b' };
const formSubtitleStyle = { margin: 0, fontSize: '13px', color: '#2d3c50', lineHeight: 1.5 };
const alertStyle = {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: '#fef2f2', border: '1px solid #fecaca',
    borderRadius: '8px', padding: '10px 14px',
    fontSize: '13px', color: '#dc2626', marginBottom: '1rem',
};
const labelStyle = {
    display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748b',
    marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.07em',
};
const fieldStyle = {
    width: '100%', padding: '12px 15px',
    border: '1.5px solid #e2e8f0', borderRadius: '9px',
    fontSize: '14px', color: '#1e293b', outline: 'none',
    boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s',
    background: 'white',
};
const errorStyle = { display: 'block', fontSize: '12px', color: '#ef4444', marginTop: '5px' };
const btnStyle = {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg, #4a1a9b, #7a47aa)',
    color: 'white', border: 'none', borderRadius: '9px',
    fontSize: '15px', fontWeight: 600, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    transition: 'transform 0.15s, box-shadow 0.15s, opacity 0.15s',
    boxShadow: '0 5px 18px rgba(55, 32, 94, 0.32)', letterSpacing: '0.02em',
};
const footerStyle = {
    textAlign: 'center', fontSize: '11px', color: '#cbd5e1',
    marginTop: '2rem', marginBottom: 0,
};

export default Login;