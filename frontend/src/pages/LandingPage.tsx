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
  Store,
  User,
  CheckCircle,
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Globe
} from 'lucide-react';
import { Link } from 'react-router-dom';
import '../App.css';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
};

const features = [
  {
    icon: <Network size={22} />,
    color: 'feature-icon-blue',
    title: 'Centralized History',
    desc: 'A shared longitudinal medication record across all pharmacies. Patients get a unique ID so prescriptions are never lost.'
  },
  {
    icon: <ShieldCheck size={22} />,
    color: 'feature-icon-ai',
    title: 'AI Drug Safety',
    desc: 'Real-time detection of severe drug-drug interactions, duplicate medications, and adverse reaction risks before dispensing.'
  },
  {
    icon: <Languages size={22} />,
    color: 'feature-icon-teal',
    title: 'Multilingual Assistance',
    desc: 'Patients receive dosage instructions and AI-driven guidance in their local language, improving chronic medication adherence.'
  },
  {
    icon: <Clock size={22} />,
    color: 'feature-icon-blue',
    title: 'Refill Intelligence',
    desc: 'Predictive algorithms notify pharmacists and patients about upcoming chronic medication refills for continuous care.'
  },
  {
    icon: <Activity size={22} />,
    color: 'feature-icon-teal',
    title: 'Pharmacy Digitization',
    desc: 'Replaces outdated paper workflows with a modern cloud-connected system built for tier-2/3 pharmacy operators.'
  },
  {
    icon: <Pill size={22} />,
    color: 'feature-icon-ai',
    title: 'Antibiotic Stewardship',
    desc: 'Tracks and flags antibiotic dispensing to combat misuse and unsafe self-medication practices at the point of sale.'
  },
];

export default function LandingPage() {
  return (
    <div className="page-wrapper">
      {/* NAV */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="logo">
            <div className="logo-icon">
              <Activity size={18} />
            </div>
            MediLink AI
          </div>

          <div className="nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#solution" className="nav-link">Solution</a>
            <a href="#about" className="nav-link">About</a>
          </div>

          <div className="nav-actions">
            <Link to="/login" className="nav-link">Sign in</Link>
            <Link to="/register/business" className="btn-secondary btn" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
              Pharmacy Portal
            </Link>
            <Link to="/register/customer" className="btn-primary btn" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
              Patient Portal <ChevronRight size={15} />
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            {/* Left */}
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="hero-eyebrow">
                <div className="ai-glow-dot" />
                Next-Generation Pharmacy Intelligence
              </motion.div>

              <motion.h1 variants={fadeUp} className="hero-title">
                Medication safety,{' '}
                <span className="hero-title-accent">powered by AI</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="hero-description">
                MediLink AI connects pharmacies into a unified intelligence network — enabling real-time drug safety checks, longitudinal records, and AI-assisted care in local languages.
              </motion.p>

              <motion.div variants={fadeUp} className="hero-actions">
                <Link to="/register/business" className="btn-primary btn" style={{ padding: '0.875rem 1.75rem', fontSize: '0.95rem' }}>
                  Get Started Free <ArrowRight size={17} />
                </Link>
                <Link to="/login" className="btn-secondary btn" style={{ padding: '0.875rem 1.75rem', fontSize: '0.95rem' }}>
                  Sign In
                </Link>
              </motion.div>
            </motion.div>

            {/* Right — mockup */}
            <motion.div
              className="hero-visual-wrap"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hero-mockup">
                <div className="mockup-bar">
                  <div className="mockup-dot" style={{ background: '#fca5a5' }} />
                  <div className="mockup-dot" style={{ background: '#fde68a' }} />
                  <div className="mockup-dot" style={{ background: '#bbf7d0' }} />
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>Pharmacist Dashboard</span>
                  </div>
                </div>
                <div className="mockup-body">
                  {/* Search bar skeleton */}
                  <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--surface-4)' }} />
                    <div className="skeleton" style={{ height: 10, width: '60%' }} />
                  </div>

                  {/* Patient rows */}
                  {[1,2,3].map((i) => (
                    <div key={i} className="mockup-row">
                      <div className="mockup-avatar">
                        <User size={14} />
                      </div>
                      <div className="mockup-lines">
                        <div className="mockup-line" style={{ width: `${50 + i * 10}%` }} />
                        <div className="mockup-line" style={{ width: `${30 + i * 5}%` }} />
                      </div>
                      <div className="pill pill-success" style={{ fontSize: '0.65rem' }}>Active</div>
                    </div>
                  ))}

                  {/* AI panel */}
                  <div className="mockup-ai-panel">
                    <div className="mockup-ai-icon">
                      <Sparkles size={14} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--ai-primary)', marginBottom: '0.4rem' }}>AI Safety Insight</div>
                      <div className="skeleton" style={{ height: 8, width: '85%', marginBottom: '0.3rem' }} />
                      <div className="skeleton" style={{ height: 8, width: '60%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <div className="trust-bar">
        <div className="trust-bar-inner">
          {[
            { icon: <Shield size={14} />, text: 'HIPAA Compliant' },
            { icon: <CheckCircle size={14} />, text: '99% Uptime SLA' },
            { icon: <Globe size={14} />, text: '10+ Regional Languages' },
            { icon: <Zap size={14} />, text: 'Real-time AI Analysis' },
          ].map((item, i) => (
            <div key={i} className="trust-item">
              {item.icon}
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section className="stats-strip">
        <div className="container">
          <motion.div
            className="stats-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            {[
              { number: '99%', label: 'Interaction Detection Accuracy' },
              { number: '10+', label: 'Regional Languages Supported' },
              { number: '24/7', label: 'Network Availability' },
              { number: '100k+', label: 'Medication Records Managed' },
            ].map((s, i) => (
              <motion.div key={i} variants={fadeUp} className="stat-cell">
                <div className="stat-number">{s.number}</div>
                <div className="stat-label">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="features-section">
        <div className="container">
          <motion.div
            className="section-header-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="section-tag">
              <Sparkles size={13} />
              Platform Capabilities
            </motion.div>
            <motion.h2 variants={fadeUp} className="section-title">
              Comprehensive Pharmacy Intelligence
            </motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">
              MediLink AI transforms fragmented local pharmacies into a unified, intelligent network — addressing the core challenges in rural and semi-urban healthcare.
            </motion.p>
          </motion.div>

          <motion.div
            className="features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp} className="feature-card">
                <div className={`feature-icon ${f.color}`}>{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <p className="feature-desc">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* JOIN */}
      <section id="solution" className="join-section">
        <div className="container">
          <div className="section-header-center" style={{ marginBottom: '2.5rem' }}>
            <h2 className="section-title">Choose your path</h2>
            <p className="section-subtitle">Whether you're a pharmacy operator or a patient, MediLink AI has a tailored experience for you.</p>
          </div>

          <div className="join-grid">
            <motion.div
              className="join-card join-card-pharmacy"
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <div className="join-card-icon" style={{ background: 'var(--primary)', color: 'white' }}>
                <Store size={26} />
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
                Pharmacy Network
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                Digitize your pharmacy, track patient records, run AI drug safety checks, and improve dispensing outcomes with intelligent tooling.
              </p>
              <Link to="/register/business" className="btn-primary btn" style={{ width: '100%', padding: '0.875rem', fontSize: '0.9rem' }}>
                Register Pharmacy <ArrowRight size={16} />
              </Link>
            </motion.div>

            <motion.div
              className="join-card join-card-patient"
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <div className="join-card-icon" style={{ background: 'var(--teal)', color: 'white' }}>
                <User size={26} />
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
                Patient Portal
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                Get your unique Medication ID, view your complete prescription history, and receive AI-guided care instructions in your local language.
              </p>
              <Link to="/register/customer" className="btn-teal btn" style={{ width: '100%', padding: '0.875rem', fontSize: '0.9rem' }}>
                Create Patient ID <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            className="cta-box"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div className="section-tag" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.25)', color: 'white', marginBottom: '1.25rem' }}>
                <Sparkles size={13} /> Request Access
              </div>
              <h2 className="cta-title">Ready to modernize your pharmacy?</h2>
              <p className="cta-desc">
                Join the MediLink AI network today to improve medication safety, digitize records, and deliver better patient outcomes.
              </p>
              <Link to="/register/business" className="btn-white">
                Request Demo Access <ArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="logo">
                <div className="logo-icon">
                  <Activity size={16} />
                </div>
                MediLink AI
              </div>
              <p className="footer-tagline">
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
            <span>© {new Date().getFullYear()} MediLink AI. All rights reserved.</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <div className="ai-glow-dot" style={{ width: 6, height: 6 }} />
              Built for the future of medication intelligence
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
