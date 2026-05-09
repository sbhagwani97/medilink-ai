import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, ArrowRight, Activity, Loader2, ShieldCheck, Sparkles, Heart, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const CustomerRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:8000/register/customer', {
        ...formData,
        user_type: 'patient'
      });
      alert('Registration successful! You can now log in.');
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left sidebar */}
      <div className="auth-sidebar" style={{ background: 'linear-gradient(145deg, #0f172a 0%, #0d3d35 50%, #0a3d2e 100%)' }}>
        <div className="auth-sidebar-content">
          <div className="logo" style={{ color: 'white' }}>
            <div className="logo-icon" style={{ background: 'linear-gradient(135deg, var(--teal) 0%, #059669 100%)' }}>
              <Activity size={18} />
            </div>
            MediLink AI
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', letterSpacing: '-0.03em', marginBottom: '1rem' }}>
              Your health history, always with you
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', lineHeight: 1.75 }}>
              Create your unique Medication ID and take control of your health journey. Access your prescription history from any MediLink pharmacy.
            </p>
          </div>

          <div className="auth-sidebar-features" style={{ marginTop: '2.5rem' }}>
            {[
              { icon: <Heart size={14} />, text: 'Lifetime medication history' },
              { icon: <ShieldCheck size={14} />, text: 'Secure & private records' },
              { icon: <Globe size={14} />, text: 'Support in your local language' },
              { icon: <Sparkles size={14} />, text: 'AI-powered health insights' },
            ].map((f, i) => (
              <div key={i} className="auth-sidebar-feature">
                <div className="auth-sidebar-feature-icon" style={{ background: 'rgba(20,184,166,0.2)' }}>{f.icon}</div>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-sidebar-quote">
          <p>"Having all my prescriptions in one place has saved me so many trips. I can show any pharmacist my full history instantly."</p>
          <div className="auth-sidebar-quote-author">Priya Sharma — Patient, Jaipur</div>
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
            <div className="user-badge pill pill-success" style={{ marginBottom: '1.25rem' }}>
              <User size={12} /> Patient Registration
            </div>
            <h1 className="auth-form-title">Create your Medication ID</h1>
            <p className="auth-form-subtitle">Your unique ID links your prescription history across all MediLink pharmacies.</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              <ShieldCheck size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-wrapper">
                <User size={16} className="input-icon" />
                <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required placeholder="e.g. Priya Sharma" className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="priya@example.com" className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-wrapper">
                <Phone size={16} className="input-icon" />
                <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} required placeholder="+91 98765 43210" className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" className="form-input" />
              </div>
            </div>

            <button
              type="submit"
              className="btn-teal btn"
              disabled={loading}
              style={{ padding: '0.875rem', fontSize: '0.95rem', marginTop: '0.5rem', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <>Create Account <ArrowRight size={17} /></>}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--teal)', fontWeight: 600 }}>Sign in here</Link>
            </div>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.825rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              ← Back to home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CustomerRegistration;
