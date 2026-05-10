import React, { useState, useEffect, useRef } from 'react';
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
  Calendar,
  Package,
  FlaskConical,
  Syringe,
  Droplet,
  Wind,
  DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';
import PatientDetailPanel from './PatientDetailPanel';

const PharmacistDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  
  // Tabs
  const [activeTab, setActiveTab] = useState('patients');

  // Patients Tab
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState<any[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);

  // History Tab
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Safety Check Tab
  const [safetyPatientId, setSafetyPatientId] = useState('');
  const [drugQuery, setDrugQuery] = useState('');
  const [drugResults, setDrugResults] = useState<any[]>([]);
  const [loadingDrugs, setLoadingDrugs] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState('');
  const [safetyLoading, setSafetyLoading] = useState(false);
  const [safetyResult, setSafetyResult] = useState<any | null>(null);
  
  // Refs for click outside
  const drugDropdownRef = useRef<HTMLDivElement>(null);

  // Inventory Tab
  const [inventory, setInventory] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [showAddInventory, setShowAddInventory] = useState(false);
  const [newInventory, setNewInventory] = useState({ drug_name: '', rxcui: '', strength: '', form: 'tablets', stock_quantity: 0, low_stock_threshold: 50, purchase_price: 0, selling_price: 0 });
  const [inventoryDrugQuery, setInventoryDrugQuery] = useState('');
  const [inventoryDrugResults, setInventoryDrugResults] = useState<any[]>([]);
  const [inventoryLoadingDrugs, setInventoryLoadingDrugs] = useState(false);
  const inventoryDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(savedUser));
    }
  }, [navigate]);

  // Load Dispense History when tab is active
  useEffect(() => {
    if (activeTab === 'history' && user?.id) {
      setLoadingHistory(true);
      axios.get(`http://localhost:8000/pharmacists/${user.id}/prescriptions`)
        .then(res => setHistory(res.data))
        .catch(err => console.error("Failed to load history", err))
        .finally(() => setLoadingHistory(false));
    }
  }, [activeTab, user]);

  // Patient Search Debounce
  useEffect(() => {
    const delay = setTimeout(() => {
      if (searchTerm) {
        setLoadingPatients(true);
        axios.get(`http://localhost:8000/patients/search?query=${searchTerm}`)
          .then(res => setPatients(res.data))
          .catch(err => console.error('Patient search failed', err))
          .finally(() => setLoadingPatients(false));
      } else {
        setPatients([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [searchTerm]);

  // Drug Search Debounce
  useEffect(() => {
    const delay = setTimeout(() => {
      if (drugQuery.length >= 2 && drugQuery !== selectedDrug) {
        setLoadingDrugs(true);
        axios.get(`http://localhost:8000/drugs/search?q=${drugQuery}`)
          .then(res => setDrugResults(res.data))
          .catch(err => console.error('Drug search failed', err))
          .finally(() => setLoadingDrugs(false));
      } else {
        setDrugResults([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [drugQuery, selectedDrug]);

  useEffect(() => {
    // Hide dropdown when clicking outside
    const handleClickOutside = (e: MouseEvent) => {
      if (drugDropdownRef.current && !drugDropdownRef.current.contains(e.target as Node)) {
        setDrugResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Inventory Drug Search Debounce
  useEffect(() => {
    const delay = setTimeout(() => {
      if (inventoryDrugQuery.length >= 2 && inventoryDrugQuery !== newInventory.drug_name) {
        setInventoryLoadingDrugs(true);
        axios.get(`http://localhost:8000/drugs/search?q=${inventoryDrugQuery}`)
          .then(res => setInventoryDrugResults(res.data))
          .catch(err => console.error('Drug search failed', err))
          .finally(() => setInventoryLoadingDrugs(false));
      } else {
        setInventoryDrugResults([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [inventoryDrugQuery, newInventory.drug_name]);

  useEffect(() => {
    // Hide inventory dropdown when clicking outside
    const handleClickOutside = (e: MouseEvent) => {
      if (inventoryDropdownRef.current && !inventoryDropdownRef.current.contains(e.target as Node)) {
        setInventoryDrugResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRunSafetyCheck = async () => {
    if (!safetyPatientId || !selectedDrug) return;
    setSafetyLoading(true);
    setSafetyResult(null);
    try {
      const response = await axios.post('http://localhost:8000/safety/check', {
        patient_id: parseInt(safetyPatientId),
        new_drug: selectedDrug
      });
      setSafetyResult(response.data);
    } catch (err) {
      console.error('Safety check failed', err);
    } finally {
      setSafetyLoading(false);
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
    { id: 'inventory', icon: <Package size={17} />, label: 'Inventory Tracker' },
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
                <div style={{ marginBottom: '1.75rem' }}>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user.full_name?.split(' ')[0]} 👋
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Here's your pharmacy snapshot for today.</p>
                </div>

                <div className="info-cards" style={{ marginBottom: '1.5rem' }}>
                  {[
                    { label: 'Patients Today', value: '24', sub: '+3 since yesterday', color: 'var(--primary)' },
                    { label: 'Safety Alerts', value: '2', sub: 'Requires review', color: 'var(--warning)' },
                  ].map((card, i) => (
                    <div key={i} className="info-card">
                      <div className="info-card-label">{card.label}</div>
                      <div className="info-card-value" style={{ color: card.color }}>{card.value}</div>
                      <div className="info-card-sub">{card.sub}</div>
                    </div>
                  ))}
                </div>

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
                    <strong style={{ color: 'var(--ai-primary)' }}>2 potential interactions</strong> flagged in today's dispenses. Patient Jane Doe's new Warfarin prescription may interact with previously dispensed Aspirin. Recommend reviewing before dispensing.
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
                    {loadingPatients
                      ? <Loader2 size={18} className="search-icon" style={{ animation: 'spin 1s linear infinite' }} />
                      : <Search size={18} className="search-icon" />
                    }
                    <input
                      type="text"
                      placeholder="Search by name, phone, or patient ID... (Try 'Jane')"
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
                        onClick={() => setSelectedPatient(patient)}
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
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Real-time drug safety analysis via RxNorm</div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    Enter a new prescription to check it against the patient's full longitudinal medication history. The AI compares current medications with our local curated knowledge base to highlight potential interactions.
                  </p>
                </div>

                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '2rem', boxShadow: 'var(--shadow-card)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '560px' }}>
                    <div className="form-group">
                      <label className="form-label">Patient ID</label>
                      <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <input 
                          type="text" 
                          placeholder="Enter Patient ID (e.g. 2 for Jane Doe)" 
                          className="form-input" 
                          value={safetyPatientId}
                          onChange={(e) => setSafetyPatientId(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ position: 'relative' }} ref={drugDropdownRef}>
                      <label className="form-label">New Medication Name (Live RxNorm Search)</label>
                      <div className="input-wrapper">
                        {loadingDrugs ? (
                          <Loader2 size={16} className="input-icon" style={{ animation: 'spin 1s linear infinite' }} />
                        ) : (
                          <Pill size={16} className="input-icon" />
                        )}
                        <input 
                          type="text" 
                          placeholder="e.g. Warfarin" 
                          className="form-input"
                          value={drugQuery}
                          onChange={(e) => {
                            setDrugQuery(e.target.value);
                            setSelectedDrug('');
                            setSafetyResult(null);
                          }}
                        />
                      </div>
                      
                      {/* Drug Search Dropdown */}
                      {drugResults.length > 0 && (
                        <div style={{
                          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.5rem',
                          background: 'var(--surface)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
                          zIndex: 20, maxHeight: '200px', overflowY: 'auto'
                        }}>
                          {drugResults.map((drug, i) => (
                            <div 
                              key={i}
                              style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.875rem' }}
                              onClick={() => {
                                setSelectedDrug(drug.name);
                                setDrugQuery(drug.name);
                                setDrugResults([]);
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                              onMouseLeave={(e) => e.currentTarget.style.background = 'var(--surface)'}
                            >
                              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{drug.name}</div>
                              {drug.rxcui && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RxCUI: {drug.rxcui}</div>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button 
                      className="btn-primary btn" 
                      style={{ padding: '0.875rem', fontSize: '0.925rem', opacity: (!safetyPatientId || !selectedDrug || safetyLoading) ? 0.7 : 1 }}
                      onClick={handleRunSafetyCheck}
                      disabled={!safetyPatientId || !selectedDrug || safetyLoading}
                    >
                      {safetyLoading ? <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={17} />}
                      {safetyLoading ? 'Analyzing...' : 'Run AI Safety Analysis'}
                    </button>
                  </div>

                  {/* Safety Result */}
                  {safetyResult && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '2rem' }}>
                      <div style={{
                        padding: '1.25rem', 
                        background: safetyResult.overall_risk === 'high' ? 'var(--danger-subtle)' : 
                                  safetyResult.overall_risk === 'moderate' ? 'var(--warning-subtle)' :
                                  safetyResult.overall_risk === 'low' ? '#fef3c7' : 'var(--teal-subtle)', 
                        border: '1px solid',
                        borderColor: safetyResult.overall_risk === 'high' ? 'var(--danger-border)' : 
                                   safetyResult.overall_risk === 'moderate' ? 'var(--warning-border)' :
                                   safetyResult.overall_risk === 'low' ? '#fde68a' : 'var(--teal-border)',
                        borderRadius: 'var(--radius-lg)', 
                        display: 'flex', gap: '0.875rem', alignItems: 'flex-start' 
                      }}>
                        {safetyResult.overall_risk === 'safe' ? (
                          <CheckCircle2 size={18} color="var(--teal)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                        ) : (
                          <AlertTriangle size={18} color={safetyResult.overall_risk === 'high' ? 'var(--danger)' : 'var(--warning)'} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                        )}
                        <div>
                          <div style={{ 
                            fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.375rem',
                            color: safetyResult.overall_risk === 'high' ? 'var(--danger)' : 
                                   safetyResult.overall_risk === 'moderate' ? 'var(--warning)' :
                                   safetyResult.overall_risk === 'low' ? '#d97706' : 'var(--teal)', 
                          }}>
                            {safetyResult.overall_risk.toUpperCase()} RISK: {safetyResult.new_drug} (RxCUI: {safetyResult.rxcui || 'N/A'})
                          </div>
                          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                            {safetyResult.summary}
                          </p>
                        </div>
                      </div>

                      {safetyResult.interactions.length > 0 && (
                        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>Detailed Interactions</h4>
                          {safetyResult.interactions.map((interaction: any, i: number) => (
                            <div key={i} style={{ background: 'var(--surface-2)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                                  {interaction.drug_a} + {interaction.drug_b}
                                </span>
                                <span style={{ fontSize: '0.75rem', background: 'var(--surface-3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                  Source: {interaction.source}
                                </span>
                              </div>
                              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{interaction.description}</p>
                              <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--primary)' }}>Recommendation: {interaction.recommendation}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* DISPENSE HISTORY */}
            {activeTab === 'history' && (
              <motion.div key="history" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
                  <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Recent Dispense History</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>All dispensing events from this pharmacy</div>
                    </div>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem', fontSize: '0.8rem' }} onClick={() => {
                       setLoadingHistory(true);
                       axios.get(`http://localhost:8000/pharmacists/${user.id}/prescriptions`)
                         .then(res => setHistory(res.data))
                         .finally(() => setLoadingHistory(false));
                    }}>
                      <RefreshCw size={14} className={loadingHistory ? "spin" : ""} />
                    </button>
                  </div>
                  
                  {loadingHistory ? (
                    <div style={{ padding: '3rem', display: 'flex', justifyContent: 'center' }}>
                      <Loader2 size={24} className="spin" color="var(--text-muted)" />
                    </div>
                  ) : history.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon"><Clock size={24} /></div>
                      <div className="empty-state-title">No dispense history yet</div>
                      <div className="empty-state-desc">When you dispense medications, they will appear here.</div>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                        <thead>
                          <tr style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Date</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Drug</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Patient ID</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {history.map((rx) => (
                            <tr key={rx.id} style={{ borderBottom: '1px solid var(--surface-3)' }}>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <Calendar size={14} />
                                  {new Date(rx.dispensed_at).toLocaleDateString()}
                                </div>
                              </td>
                              <td style={{ padding: '1rem 1.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                                {rx.drug_name} {rx.dosage && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{rx.dosage}</span>}
                              </td>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>MED-{rx.patient_id}</td>
                              <td style={{ padding: '1rem 1.5rem' }}>
                                <span style={{
                                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                  padding: '0.2rem 0.625rem', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600,
                                  background: rx.is_active ? 'var(--teal-subtle)' : 'var(--surface-3)',
                                  color: rx.is_active ? 'var(--teal)' : 'var(--text-muted)',
                                }}>
                                  {rx.is_active ? 'Active' : 'Completed'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
            {/* INVENTORY TAB */}
            {activeTab === 'inventory' && (
              <motion.div key="inventory" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
                  <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Inventory & Alerts</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Track medication stock and set low-stock thresholds</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} onClick={() => setShowAddInventory(!showAddInventory)}>
                        {showAddInventory ? 'Cancel' : 'Add Stock'}
                      </button>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem', fontSize: '0.8rem' }} onClick={() => {
                        setLoadingInventory(true);
                        axios.get(`http://localhost:8000/inventory/${user.id}`)
                          .then(res => setInventory(res.data))
                          .finally(() => setLoadingInventory(false));
                      }}>
                        <RefreshCw size={14} className={loadingInventory ? "spin" : ""} />
                      </button>
                    </div>
                  </div>
                  
                  {showAddInventory && (
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>Restock / Add Medication</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div style={{ position: 'relative' }} ref={inventoryDropdownRef}>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Drug Name</label>
                          <div className="input-wrapper">
                            {inventoryLoadingDrugs ? (
                              <Loader2 size={14} className="input-icon spin" />
                            ) : (
                              <Pill size={14} className="input-icon" />
                            )}
                            <input type="text" className="form-input" style={{ padding: '0.5rem 0.5rem 0.5rem 2rem', fontSize: '0.875rem' }} 
                              value={inventoryDrugQuery} 
                              onChange={(e) => {
                                setInventoryDrugQuery(e.target.value);
                                setNewInventory({...newInventory, drug_name: e.target.value, rxcui: ''});
                              }} 
                              placeholder="Search drug..." 
                            />
                          </div>
                          {inventoryDrugResults.length > 0 && (
                            <div style={{
                              position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.5rem',
                              background: 'var(--surface)', border: '1px solid var(--border)',
                              borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
                              zIndex: 20, maxHeight: '200px', overflowY: 'auto'
                            }}>
                              {inventoryDrugResults.map((drug, i) => (
                                <div 
                                  key={i}
                                  style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.875rem' }}
                                  onClick={() => {
                                    setInventoryDrugQuery(drug.name);
                                    setNewInventory({...newInventory, drug_name: drug.name, rxcui: drug.rxcui || ''});
                                    setInventoryDrugResults([]);
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--surface)'}
                                >
                                  <div style={{ fontWeight: 600 }}>{drug.name}</div>
                                  {drug.rxcui && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RxCUI: {drug.rxcui}</div>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Strength</label>
                          <input type="text" className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.strength || ''} onChange={(e) => setNewInventory({...newInventory, strength: e.target.value})} placeholder="e.g. 500mg" />
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Form</label>
                          <select className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.form || 'tablets'} onChange={(e) => setNewInventory({...newInventory, form: e.target.value})}>
                            <option value="tablets">Tablets</option>
                            <option value="capsules">Capsules</option>
                            <option value="vials">Vials</option>
                            <option value="syrup">Syrup</option>
                            <option value="inhaler">Inhaler</option>
                            <option value="cream">Cream</option>
                            <option value="drops">Drops</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Quantity to Add</label>
                          <input type="number" className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.stock_quantity || ''} onChange={(e) => setNewInventory({...newInventory, stock_quantity: parseInt(e.target.value) || 0})} placeholder="0" />
                        </div>
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }}>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Purchase Price (per unit)</label>
                          <input type="number" step="0.01" className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.purchase_price || ''} onChange={(e) => setNewInventory({...newInventory, purchase_price: parseFloat(e.target.value) || 0})} placeholder="0.00" />
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Selling Price (per unit)</label>
                          <input type="number" step="0.01" className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.selling_price || ''} onChange={(e) => setNewInventory({...newInventory, selling_price: parseFloat(e.target.value) || 0})} placeholder="0.00" />
                        </div>
                        <div>
                          <label className="form-label" style={{ fontSize: '0.75rem' }}>Low Stock Alert Threshold</label>
                          <input type="number" className="form-input" style={{ padding: '0.5rem', fontSize: '0.875rem' }} value={newInventory.low_stock_threshold || ''} onChange={(e) => setNewInventory({...newInventory, low_stock_threshold: parseInt(e.target.value) || 0})} placeholder="50" />
                        </div>
                        <button className="btn-primary btn" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={() => {
                          axios.post(`http://localhost:8000/inventory/${user.id}`, newInventory)
                            .then(() => {
                              setShowAddInventory(false);
                              setInventoryDrugQuery('');
                              setNewInventory({ drug_name: '', rxcui: '', strength: '', form: 'tablets', stock_quantity: 0, low_stock_threshold: 50, purchase_price: 0, selling_price: 0 });
                              axios.get(`http://localhost:8000/inventory/${user.id}`).then(res => setInventory(res.data));
                            });
                        }}>
                          Save
                        </button>
                      </div>
                    </div>
                  )}

                  {loadingInventory ? (
                    <div style={{ padding: '3rem', display: 'flex', justifyContent: 'center' }}>
                      <Loader2 size={24} className="spin" color="var(--text-muted)" />
                    </div>
                  ) : inventory.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon"><Package size={24} /></div>
                      <div className="empty-state-title">No inventory tracked</div>
                      <div className="empty-state-desc">Add stock to start tracking and receive alerts.</div>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                        <thead>
                          <tr style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Medication</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Form</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Current Stock</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Avg Buy / Sell</th>
                            <th style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inventory.map((item) => {
                            const getFormIcon = (form: string) => {
                              switch(form?.toLowerCase()) {
                                case 'vials': return <Syringe size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle', color: 'var(--text-muted)' }} />;
                                case 'syrup':
                                case 'drops':
                                case 'cream': return <Droplet size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle', color: 'var(--text-muted)' }} />;
                                case 'inhaler': return <Wind size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle', color: 'var(--text-muted)' }} />;
                                case 'tablets':
                                case 'capsules':
                                default: return <Pill size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle', color: 'var(--text-muted)' }} />;
                              }
                            };
                            return (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--surface-3)' }}>
                              <td style={{ padding: '1rem 1.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                                {item.drug_name}
                                {item.strength && <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)', fontWeight: 400 }}>{item.strength}</span>}
                              </td>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                                {getFormIcon(item.form)} {item.form || 'Unknown'}
                              </td>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>
                                <span style={{ fontWeight: 600, color: item.stock_quantity <= item.low_stock_threshold ? 'var(--danger)' : 'var(--text-primary)' }}>
                                  {item.stock_quantity}
                                </span> <span style={{ fontSize: '0.75rem' }}>/ alert at {item.low_stock_threshold}</span>
                              </td>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <DollarSign size={12} color="var(--danger)" /> {item.average_purchase_price ? item.average_purchase_price.toFixed(2) : '0.00'}
                                  <span style={{ margin: '0 0.5rem', color: 'var(--border)' }}>|</span>
                                  <DollarSign size={12} color="var(--teal)" /> {item.average_selling_price ? item.average_selling_price.toFixed(2) : '0.00'}
                                </div>
                              </td>
                              <td style={{ padding: '1rem 1.5rem' }}>
                                {item.stock_quantity <= item.low_stock_threshold ? (
                                  <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                    padding: '0.2rem 0.625rem', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600,
                                    background: 'var(--danger-subtle)', color: 'var(--danger)',
                                  }}>
                                    Low Stock
                                  </span>
                                ) : (
                                  <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                                    padding: '0.2rem 0.625rem', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600,
                                    background: 'var(--teal-subtle)', color: 'var(--teal)',
                                  }}>
                                    Healthy
                                  </span>
                                )}
                              </td>
                            </tr>
                          )})}
                        </tbody>
                      </table>
                    </div>
                  )}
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
      
      {/* Patient Detail Panel Overlay */}
      {selectedPatient && (
        <PatientDetailPanel 
          patient={selectedPatient} 
          onClose={() => setSelectedPatient(null)} 
        />
      )}
    </div>
  );
};

export default PharmacistDashboard;
