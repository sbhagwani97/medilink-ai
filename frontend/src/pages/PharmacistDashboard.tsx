import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const PharmacistDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('patients');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(savedUser));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="app-wrapper" style={{ padding: '2rem' }}>
      <div className="glow-effect"></div>
      
      <div className="container">
        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <div className="logo" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
              <Activity color="#0ea5e9" size={24} />
              <span>MediLink AI</span>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Pharmacist Portal • {user.full_name}</p>
          </div>
          
          <button onClick={handleLogout} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <LogOut size={18} /> Logout
          </button>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem' }}>
          {/* Sidebar */}
          <aside className="glass-panel" style={{ padding: '1.5rem', height: 'fit-content' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => setActiveTab('patients')}
                style={{ 
                  padding: '0.75rem 1rem', 
                  borderRadius: '8px', 
                  background: activeTab === 'patients' ? 'rgba(14, 165, 233, 0.1)' : 'transparent',
                  color: activeTab === 'patients' ? 'var(--primary)' : 'var(--text-muted)',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  fontWeight: 600
                }}
              >
                <User size={20} /> Patient Directory
              </button>
              <button 
                onClick={() => setActiveTab('safety')}
                style={{ 
                  padding: '0.75rem 1rem', 
                  borderRadius: '8px', 
                  background: activeTab === 'safety' ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                  color: activeTab === 'safety' ? 'var(--secondary)' : 'var(--text-muted)',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  fontWeight: 600
                }}
              >
                <ShieldAlert size={20} /> AI Safety Check
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                style={{ 
                  padding: '0.75rem 1rem', 
                  borderRadius: '8px', 
                  background: activeTab === 'history' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                  color: 'var(--text-muted)',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <Clock size={20} /> Dispense History
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            {activeTab === 'patients' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                  <h2 style={{ marginBottom: '1.5rem' }}>Search Patient Records</h2>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Search size={20} style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} />
                    <input 
                      type="text" 
                      placeholder="Search by name, phone, or unique ID..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ width: '100%', padding: '1rem 1rem 1rem 3rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'white', outline: 'none', fontSize: '1.1rem' }} 
                    />
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '0' }}>
                  <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.25rem' }}>Recent Patients</h3>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Showing 1 record</span>
                  </div>
                  
                  <div style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)' }}>
                          <User size={24} />
                        </div>
                        <div>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Jane Doe</h4>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>ID: MED-7729-1X • +1 987 654 321</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--secondary)' }}>Stable Adherence</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last refill: 12 days ago</p>
                        </div>
                        <ChevronRight size={20} color="var(--text-muted)" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'safety' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                  <ShieldAlert size={64} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
                  <h2>AI Interaction Intelligence</h2>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
                    Enter a new prescription to check against the patient's longitudinal history for safety risks.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'left' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem' }}>Select Patient</label>
                      <select style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white' }}>
                        <option>Jane Doe (MED-7729-1X)</option>
                      </select>
                    </div>
                    
                    <div style={{ textAlign: 'left' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem' }}>New Medication Name</label>
                      <input type="text" placeholder="e.g. Warfarin" style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'white' }} />
                    </div>

                    <button className="btn-primary" style={{ padding: '1rem', marginTop: '1rem' }}>
                      Run AI Safety Analysis
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default PharmacistDashboard;
