import React from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  ShieldCheck, 
  Languages, 
  Clock, 
  ChevronRight,
  Pill,
  Network,
  Menu,
  Store,
  User
} from 'lucide-react';
import { Link } from 'react-router-dom';
import '../App.css';

function LandingPage() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <div className="app-wrapper">
      <div className="glow-effect"></div>
      
      <div className="container">
        {/* Navigation */}
        <nav className="navbar">
          <div className="logo">
            <Activity color="#0ea5e9" size={32} />
            <span>MediLink AI</span>
          </div>
          <div className="nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#solution" className="nav-link">Solution</a>
            <a href="#about" className="nav-link">About Us</a>
          </div>
          <div className="nav-actions">
            <Link to="/login" className="nav-link" style={{ marginRight: '1.5rem', fontWeight: 600 }}>Login</Link>
            <Link to="/register/business" className="nav-link" style={{ marginRight: '1rem', fontWeight: 600 }}>Pharmacy</Link>
            <Link to="/register/customer" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              Patient Portal <ChevronRight size={18} />
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="hero">
          <motion.div 
            className="hero-content"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div variants={fadeIn} className="hero-badge">
              Next-Gen Pharmacy Network
            </motion.div>
            <motion.h1 variants={fadeIn} className="hero-title">
              Centralized Pharmacy <span>Intelligence</span>
            </motion.h1>
            <motion.p variants={fadeIn} className="hero-description">
              Empowering pharmacies across tier-2 and tier-3 cities to securely track medication history, improve safety, and provide AI-assisted patient support in local languages.
            </motion.p>
            <motion.div variants={fadeIn} className="hero-actions">
              <Link to="/register/business" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                For Pharmacies <ChevronRight size={20} />
              </Link>
              <Link to="/register/customer" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                For Patients <ChevronRight size={20} />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div 
            className="hero-visual"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="dashboard-mockup glass-panel" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', background: 'linear-gradient(135deg, rgba(30,41,59,0.9) 0%, rgba(15,23,42,0.95) 100%)' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40px', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 1rem', gap: '0.5rem' }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444' }}></div>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#eab308' }}></div>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#22c55e' }}></div>
              </div>
              
              <Activity size={64} color="#0ea5e9" opacity={0.5} />
              <h3 style={{ color: '#f8fafc', fontWeight: 600 }}>Pharmacist Dashboard</h3>
              <p style={{ color: '#cbd5e1', fontSize: '0.875rem' }}>Patient History • AI Interaction Check</p>
              
              <div style={{ width: '80%', height: '150px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', marginTop: '1rem', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ height: '12px', width: '30%', background: 'rgba(14, 165, 233, 0.4)', borderRadius: '4px' }}></div>
                <div style={{ height: '12px', width: '80%', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px' }}></div>
                <div style={{ height: '12px', width: '60%', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px' }}></div>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <div style={{ height: '24px', width: '80px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '4px', border: '1px solid rgba(16, 185, 129, 0.3)' }}></div>
                  <div style={{ height: '24px', width: '80px', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.3)' }}></div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Join Selection Section */}
        <section id="join" style={{ padding: '4rem 0', marginTop: '-2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <motion.div 
              className="glass-panel" 
              style={{ padding: '3rem', textAlign: 'center', border: '1px solid var(--primary)' }}
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <div style={{ background: 'rgba(14, 165, 233, 0.1)', padding: '1.5rem', borderRadius: '50%', display: 'inline-block', marginBottom: '1.5rem', color: 'var(--primary)' }}>
                <Store size={40} />
              </div>
              <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Pharmacy Network</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Digitize your pharmacy, track records, and improve safety with AI tools.</p>
              <Link to="/register/business" className="btn-primary" style={{ width: '100%', display: 'block', textDecoration: 'none' }}>
                Register Pharmacy
              </Link>
            </motion.div>

            <motion.div 
              className="glass-panel" 
              style={{ padding: '3rem', textAlign: 'center', border: '1px solid var(--secondary)' }}
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1.5rem', borderRadius: '50%', display: 'inline-block', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
                <User size={40} />
              </div>
              <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Patient Portal</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Get your Medication ID, view history, and receive local language guidance.</p>
              <Link to="/register/customer" className="btn-primary" style={{ width: '100%', display: 'block', textDecoration: 'none', background: 'linear-gradient(135deg, var(--secondary) 0%, #059669 100%)' }}>
                Create Patient ID
              </Link>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <motion.div 
            className="stats-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeIn} className="stat-item">
              <h3>99%</h3>
              <p>Interaction Detection</p>
            </motion.div>
            <motion.div variants={fadeIn} className="stat-item">
              <h3>10+</h3>
              <p>Regional Languages</p>
            </motion.div>
            <motion.div variants={fadeIn} className="stat-item">
              <h3>24/7</h3>
              <p>Network Availability</p>
            </motion.div>
            <motion.div variants={fadeIn} className="stat-item">
              <h3>100k+</h3>
              <p>Medication Records</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Comprehensive Pharmacy Intelligence</h2>
            <p className="section-subtitle">
              MediLink AI transforms fragmented local pharmacies into a unified, intelligent network, directly addressing the core challenges in rural and semi-urban healthcare.
            </p>
          </div>

          <motion.div 
            className="features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <Network size={28} />
              </div>
              <h3 className="feature-title">Centralized History</h3>
              <p className="feature-desc">
                Creates a shared longitudinal medication record across pharmacies. Patients get a unique ID, so prescriptions are never truly "lost" again.
              </p>
            </motion.div>

            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3 className="feature-title">AI Drug Safety</h3>
              <p className="feature-desc">
                Real-time checks to detect severe drug-drug interactions, duplicate medications, and potential adverse reactions before they happen.
              </p>
            </motion.div>

            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <Languages size={28} />
              </div>
              <h3 className="feature-title">Multilingual Assistance</h3>
              <p className="feature-desc">
                Patients receive dosage instructions and AI-driven guidance in their local languages, vastly improving chronic medication adherence.
              </p>
            </motion.div>

            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <Clock size={28} />
              </div>
              <h3 className="feature-title">Refill Intelligence</h3>
              <p className="feature-desc">
                Predictive algorithms notify pharmacists and patients about upcoming chronic medication refills, improving continuous care.
              </p>
            </motion.div>
            
            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <Activity size={28} />
              </div>
              <h3 className="feature-title">Pharmacy Digitization</h3>
              <p className="feature-desc">
                Replaces outdated paper-based workflows with a modern, cloud-connected system built specifically for tier-2/3 operators.
              </p>
            </motion.div>

            <motion.div variants={fadeIn} className="feature-card glass-panel">
              <div className="feature-icon-wrapper">
                <Pill size={28} />
              </div>
              <h3 className="feature-title">Antibiotic Stewardship</h3>
              <p className="feature-desc">
                Tracks and flags antibiotic dispensing to help combat misuse and unsafe self-medication practices at the point of sale.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <motion.div 
            className="cta-box glass-panel"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="cta-title">Ready to modernize your pharmacy?</h2>
            <p className="cta-desc">
              Join the MediLink AI network today to improve medication safety, digitize your records, and provide better patient outcomes.
            </p>
            <Link to="/register/business" className="btn-primary" style={{ display: 'inline-block', padding: '1rem 2rem', fontSize: '1.125rem', textDecoration: 'none' }}>
              Request Demo Access
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-col" style={{ flex: 2 }}>
              <div className="logo" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
                <Activity color="#0ea5e9" size={24} />
                <span>MediLink AI</span>
              </div>
              <p style={{ color: 'var(--text-muted)', maxWidth: '300px' }}>
                The core infrastructure for modern, safe, and intelligent pharmacies in tier-2 and tier-3 cities.
              </p>
            </div>
            
            <div className="footer-col">
              <h4>Platform</h4>
              <ul className="footer-links">
                <li><a href="#">Patient App</a></li>
                <li><a href="#">Pharmacist Portal</a></li>
                <li><a href="#">API Gateway</a></li>
                <li><a href="#">Integrations</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>Company</h4>
              <ul className="footer-links">
                <li><a href="#">About Us</a></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>Legal</h4>
              <ul className="footer-links">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">HIPAA Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} MediLink AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
