import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Store, Building2, MapPin, Phone, Mail, ArrowRight, CheckCircle2, Lock, Loader2, Activity, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const BusinessRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    license_number: '',
    address: '',
    full_name: '',
    email: '',
    phone_number: '',
    password: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:8000/register/business', {
        user: {
          email: formData.email,
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          password: formData.password,
          user_type: 'pharmacist'
        },
        pharmacy: {
          name: formData.name,
          license_number: formData.license_number,
          address: formData.address
        }
      });
      alert('Pharmacy registered successfully! You can now log in to the pharmacist portal.');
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
      <div className="auth-sidebar">
        <div className="auth-sidebar-content">
          <div className="logo" style={{ color: 'white' }}>
            <div className="logo-icon"><Activity size={18} /></div>
            MediLink AI
          </div>

          <div style={{ marginTop: '4rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', letterSpacing: '-0.03em', marginBottom: '1rem' }}>
              Join the pharmacy intelligence network
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', lineHeight: 1.75 }}>
              Digitize your pharmacy, protect your patients with AI safety checks, and become part of India's most trusted medication network.
            </p>
          </div>

          <div className="auth-sidebar-features" style={{ marginTop: '2.5rem' }}>
            {[
              { icon: <ShieldCheck size={14} />, text: 'AI-powered drug interaction detection' },
              { icon: <Store size={14} />, text: 'Centralized dispensing records' },
              { icon: <Sparkles size={14} />, text: 'Instant patient history lookup' },
              { icon: <CheckCircle2 size={14} />, text: 'HIPAA-compliant data handling' },
            ].map((f, i) => (
              <div key={i} className="auth-sidebar-feature">
                <div className="auth-sidebar-feature-icon">{f.icon}</div>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-sidebar-quote">
          <p>"Setting up was incredibly simple. Within an hour we had our entire patient database connected and the AI safety checks were already flagging potential issues."</p>
          <div className="auth-sidebar-quote-author">Rajesh Mehta — Mehta Medical Stores, Pune</div>
        </div>
      </div>

      {/* Right form */}
      <div className="auth-main" style={{ alignItems: 'flex-start', paddingTop: '3rem', overflowY: 'auto' }}>
        <motion.div
          className="auth-form-container auth-wide"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-form-header">
            <div className="user-badge pill pill-info" style={{ marginBottom: '1.25rem' }}>
              <Store size={12} /> Pharmacy Registration
            </div>
            <h1 className="auth-form-title">Register your pharmacy</h1>
            <p className="auth-form-subtitle">Join the MediLink AI network to modernize your pharmacy operations.</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              <ShieldCheck size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Pharmacy Info */}
            <div className="form-section-label">Pharmacy Information</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Pharmacy Name</label>
                <div className="input-wrapper">
                  <Building2 size={16} className="input-icon" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="City Care Pharmacy" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">License Number</label>
                <div className="input-wrapper">
                  <CheckCircle2 size={16} className="input-icon" />
                  <input type="text" name="license_number" value={formData.license_number} onChange={handleChange} required placeholder="Pharmacy License No." className="form-input" />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Full Address</label>
              <div className="input-wrapper" style={{ alignItems: 'flex-start' }}>
                <MapPin size={16} className="input-icon" style={{ top: '0.875rem' }} />
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Enter complete pharmacy address..."
                  rows={3}
                  className="form-input"
                  style={{ resize: 'vertical', paddingTop: '0.75rem' }}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="form-section-label" style={{ marginTop: '0.5rem' }}>Owner / Pharmacist Details</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-wrapper">
                  <Building2 size={16} className="input-icon" />
                  <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required placeholder="Pharmacist Name" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-wrapper">
                  <Mail size={16} className="input-icon" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="owner@pharmacy.com" className="form-input" />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
            </div>

            <button
              type="submit"
              className="btn-primary btn"
              disabled={loading}
              style={{ padding: '0.875rem', fontSize: '0.95rem', marginTop: '0.75rem', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <>Register Pharmacy <ArrowRight size={17} /></>}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in here</Link>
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

export default BusinessRegistration;
