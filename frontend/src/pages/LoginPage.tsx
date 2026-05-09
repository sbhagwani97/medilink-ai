import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Activity, Loader2, ShieldCheck, Sparkles, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:8000/login', formData);
      localStorage.setItem('user', JSON.stringify(response.data));
      if (response.data.user_type === 'pharmacist') {
        navigate('/dashboard');
      } else {
        alert('Patient Dashboard coming soon!');
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left sidebar */}
      <div className="auth-sidebar">
        <div className="auth-sidebar-content">
          <div className="logo" style={{ color: 'white' }}>
            <div className="logo-icon">
              <Activity size={18} />
            </div>
            MediLink AI
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', letterSpacing: '-0.03em', marginBottom: '1rem' }}>
              Pharmacy intelligence for the future of care
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', lineHeight: 1.75 }}>
              A unified platform connecting pharmacies, patients, and AI to deliver safer medication outcomes across every community.
            </p>
          </div>

          <div className="auth-sidebar-features">
            {[
              { icon: <ShieldCheck size={14} />, text: 'Real-time AI drug interaction checks' },
              { icon: <Globe size={14} />, text: 'Multilingual patient support' },
              { icon: <Sparkles size={14} />, text: 'Longitudinal medication records' },
            ].map((f, i) => (
              <div key={i} className="auth-sidebar-feature">
                <div className="auth-sidebar-feature-icon">{f.icon}</div>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-sidebar-quote">
          <p>"MediLink transformed how we manage patient safety. The AI flagged a critical interaction that could have been life-threatening."</p>
          <div className="auth-sidebar-quote-author">Dr. Ananya Krishnan — Senior Pharmacist, Bengaluru</div>
        </div>
      </div>

      {/* Right form */}
      <div className="auth-main">
        <motion.div
          className="auth-form-container"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-form-header">
            <div className="user-badge pill pill-info" style={{ marginBottom: '1.25rem' }}>
              <Activity size={12} /> Pharmacist Portal
            </div>
            <h1 className="auth-form-title">Welcome back</h1>
            <p className="auth-form-subtitle">Sign in to access your MediLink AI dashboard</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              <ShieldCheck size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="name@pharmacy.com"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <a href="#" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>Forgot password?</a>
              </div>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="form-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary btn"
              disabled={loading}
              style={{ padding: '0.875rem', fontSize: '0.95rem', marginTop: '0.5rem', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <>Sign In <ArrowRight size={17} /></>}
            </button>
          </form>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <div className="divider-label">
              <span>new to medilink?</span>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <Link to="/register/business" className="btn-secondary btn" style={{ flex: 1, fontSize: '0.85rem' }}>
                Register Pharmacy
              </Link>
              <Link to="/register/customer" className="btn-secondary btn" style={{ flex: 1, fontSize: '0.85rem' }}>
                Patient Sign Up
              </Link>
            </div>
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.825rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              ← Back to home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
