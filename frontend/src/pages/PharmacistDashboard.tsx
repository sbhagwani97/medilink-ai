import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  User,
  Activity,
  Pill,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  LogOut,
  ShieldAlert,
  Sparkles,
  LayoutDashboard,
  Users,
  RefreshCw,
  Bell,
  TrendingUp,
  Loader2,
  ArrowRight,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const PharmacistDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(savedUser));
    }
  }, [navigate]);

  useEffect(() => {
    const delay = setTimeout(() => {
      if (searchTerm) {
        handleSearch();
      } else {
        setPatients([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [searchTerm]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:8000/patients/search?query=${searchTerm}`);
      setPatients(response.data);
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  const navItems = [
    { id: 'overview', icon: <LayoutDashboard size={17} />, label: 'Overview' },
    { id: 'patients', icon: <Users size={17} />, label: 'Patient Directory' },
    { id: 'safety', icon: <ShieldAlert size={17} />, label: 'AI Safety Check' },
    { id: 'history', icon: <Clock size={17} />, label: 'Dispense History' },
    { id: 'refills', icon: <RefreshCw size={17} />, label: 'Refill Alerts' },
  ];

  const initials = user.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="dashboard-layout">
      {/* ===== SIDEBAR ===== */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo" style={{ fontSize: '1rem' }}>
            <div className="logo-icon" style={{ width: 28, height: 28 }}>
              <Activity size={14} />
            </div>
            MediLink AI
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: '1rem' }}>AI Tools</div>
          <button
            className={`sidebar-item ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            <Sparkles size={17} />
            AI Insights
          </button>
          <button className="sidebar-item">
            <TrendingUp size={17} />
            Analytics
          </button>
        </nav>

        <div className="sidebar-footer">
          {/* User info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--surface-2)', marginBottom: '0.5rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-subtle)', border: '1px solid var(--primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.full_name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Pharmacist</div>
            </div>
          </div>
          <button className="sidebar-item" onClick={handleLogout} style={{ color: 'var(--danger)' }}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ===== MAIN ===== */}
      <div className="dashboard-main">
        {/* Top bar */}
        <header className="topbar">
          <div>
            <div className="topbar-title">
              {navItems.find(n => n.id === activeTab)?.label ?? 'AI Insights'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <div className="topbar-right">
            <button className="btn-secondary btn" style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
              <Bell size={17} />
            </button>
            <div className="pill pill-ai" style={{ fontSize: '0.75rem' }}>
              <div className="ai-glow-dot" style={{ width: 6, height: 6 }} />
              AI Active
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="dashboard-content">
          <AnimatePresence mode="wait">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {/* Welcome */}
                <div style={{ marginBottom: '1.75rem' }}>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user.full_name?.split(' ')[0]} 👋
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Here's your pharmacy snapshot for today.</p>
                </div>

                {/* KPI Cards */}
                <div className="info-cards" style={{ marginBottom: '1.5rem' }}>
                  {[
                    { label: 'Patients Today', value: '24', sub: '+3 since yesterday', color: 'var(--primary)' },
                    { label: 'Safety Alerts', value: '2', sub: 'Requires review', color: 'var(--warning)' },
                    { label: 'Refill Due', value: '7', sub: 'Next 48 hours', color: 'var(--teal)' },
                  ].map((card, i) => (
                    <div key={i} className="info-card">
                      <div className="info-card-label">{card.label}</div>
                      <div className="info-card-value" style={{ color: card.color }}>{card.value}</div>
                      <div className="info-card-sub">{card.sub}</div>
                    </div>
                  ))}
                </div>

                {/* AI Insight panel */}
                <div className="ai-panel">
                  <div className="ai-panel-header">
                    <div className="ai-panel-icon">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ai-primary)' }}>AI Copilot</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Updated just now</div>
                    </div>
                    <div className="pill pill-ai" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                      <div className="ai-glow-dot" style={{ width: 6, height: 6 }} /> Live
                    </div>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    <strong style={{ color: 'var(--ai-primary)' }}>2 potential interactions</strong> flagged in today's dispenses. Patient Ravi Kumar's new Warfarin prescription may interact with previously dispensed Aspirin. Recommend reviewing before dispensing.
                  </p>
                  <button className="btn-secondary btn" style={{ marginTop: '1.25rem', fontSize: '0.825rem', padding: '0.5rem 1rem' }} onClick={() => setActiveTab('safety')}>
                    Review Safety Check <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* PATIENT DIRECTORY */}
            {activeTab === 'patients' && (
              <motion.div key="patients" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className="search-panel">
                  <div style={{ marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Search Patient Records</h2>
                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Look up any patient by name, phone number, or their unique Medication ID.</p>
                  </div>
                  <div className="search-bar">
                    {loading
                      ? <Loader2 size={18} className="search-icon" style={{ animation: 'spin 1s linear infinite' }} />
                      : <Search size={18} className="search-icon" />
                    }
                    <input
                      type="text"
                      placeholder="Search by name, phone, or patient ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                      id="patient-search"
                    />
                  </div>
                </div>

                <div className="results-panel">
                  <div className="results-header">
                    <span className="results-title">
                      {searchTerm ? 'Search Results' : 'Recent Patients'}
                    </span>
                    <span className="results-count">
                      {patients.length} record{patients.length !== 1 ? 's' : ''} found
                    </span>
                  </div>

                  {patients.length > 0 ? (
                    patients.map((patient: any) => (
                      <motion.div
                        key={patient.id}
                        className="patient-row"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div className="patient-avatar">
                            {patient.full_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{patient.full_name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                              MED-{patient.id} &nbsp;·&nbsp; {patient.phone_number}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                          <div className="pill pill-success" style={{ fontSize: '0.7rem' }}>
                            <CheckCircle2 size={11} /> Active
                          </div>
                          <ChevronRight size={17} color="var(--text-muted)" />
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        {searchTerm ? <Search size={24} /> : <Users size={24} />}
                      </div>
                      <div className="empty-state-title">
                        {searchTerm ? 'No patients found' : 'Search for a patient'}
                      </div>
                      <div className="empty-state-desc">
                        {searchTerm
                          ? `No results for "${searchTerm}". Try a different name or phone number.`
                          : 'Enter a name, phone number, or Medication ID to find a patient.'}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* AI SAFETY CHECK */}
            {activeTab === 'safety' && (
              <motion.div key="safety" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className="ai-panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="ai-panel-header">
                    <div className="ai-panel-icon"><Sparkles size={20} /></div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ai-primary)' }}>AI Interaction Intelligence</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Real-time drug safety analysis</div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    Enter a new prescription to check it against the patient's full longitudinal medication history for interactions, duplicates, and adverse risk factors.
                  </p>
                </div>

                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '2rem', boxShadow: 'var(--shadow-card)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '560px' }}>
                    <div className="form-group">
                      <label className="form-label">Select Patient</label>
                      <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <select className="form-input" style={{ paddingLeft: '2.75rem', cursor: 'pointer' }}>
                          <option>Jane Doe (MED-7729-1X)</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">New Medication Name</label>
                      <div className="input-wrapper">
                        <Pill size={16} className="input-icon" />
                        <input type="text" placeholder="e.g. Warfarin 5mg" className="form-input" />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Dosage & Frequency</label>
                      <div className="input-wrapper">
                        <Info size={16} className="input-icon" />
                        <input type="text" placeholder="e.g. 5mg once daily" className="form-input" />
                      </div>
                    </div>

                    <button className="btn-primary btn" style={{ padding: '0.875rem', fontSize: '0.925rem' }}>
                      <Sparkles size={17} />
                      Run AI Safety Analysis
                    </button>
                  </div>

                  {/* Sample alert result */}
                  <div style={{ marginTop: '2rem', padding: '1.25rem', background: 'var(--warning-subtle)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                    <AlertTriangle size={18} color="var(--warning)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--warning)', marginBottom: '0.375rem' }}>Moderate Interaction Detected</div>
                      <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                        Warfarin combined with the patient's current Aspirin prescription may increase bleeding risk. Consult prescribing physician before dispensing.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* DISPENSE HISTORY placeholder */}
            {activeTab === 'history' && (
              <motion.div key="history" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-card)' }}>
                  <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Recent Dispense History</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>All dispensing events from this pharmacy</div>
                  </div>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Clock size={24} /></div>
                    <div className="empty-state-title">Dispense history coming soon</div>
                    <div className="empty-state-desc">This section will show a full audit trail of all medications dispensed.</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* REFILLS placeholder */}
            {activeTab === 'refills' && (
              <motion.div key="refills" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-card)' }}>
                  <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Refill Alerts</div>
                  </div>
                  <div className="empty-state">
                    <div className="empty-state-icon"><RefreshCw size={24} /></div>
                    <div className="empty-state-title">Refill intelligence coming soon</div>
                    <div className="empty-state-desc">AI will predict upcoming refill needs and notify you automatically.</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI INSIGHTS placeholder */}
            {activeTab === 'insights' && (
              <motion.div key="insights" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className="ai-panel">
                  <div className="ai-panel-header">
                    <div className="ai-panel-icon"><Sparkles size={20} /></div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ai-primary)' }}>AI Insights</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Pharmacy-wide intelligence summary</div>
                    </div>
                  </div>
                  <div className="empty-state" style={{ padding: '2rem 0 0' }}>
                    <div className="empty-state-icon" style={{ background: 'var(--ai-subtle)', color: 'var(--ai-primary)' }}><Sparkles size={24} /></div>
                    <div className="empty-state-title">AI Insights coming soon</div>
                    <div className="empty-state-desc">Advanced predictive analytics and medication trend intelligence will appear here.</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default PharmacistDashboard;
