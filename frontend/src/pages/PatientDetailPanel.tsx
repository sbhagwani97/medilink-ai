import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Pill,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  Activity,
  Loader2,
  User,
  Hash,
} from 'lucide-react';
import axios from 'axios';

interface Patient {
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
  user_type: string;
  is_active: boolean;
}

interface Prescription {
  id: number;
  drug_name: string;
  rxcui: string | null;
  dosage: string | null;
  frequency: string | null;
  duration_days: number | null;
  indication: string | null;
  notes: string | null;
  dispensed_at: string;
  is_active: boolean;
}

interface Props {
  patient: Patient | null;
  onClose: () => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  active: 'var(--teal)',
  inactive: 'var(--text-muted)',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const PatientDetailPanel: React.FC<Props> = ({ patient, onClose }) => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!patient) return;
    setLoading(true);
    setError(null);
    setPrescriptions([]);
    axios
      .get<Prescription[]>(`http://localhost:8000/patients/${patient.id}/prescriptions`)
      .then((res) => setPrescriptions(res.data))
      .catch(() => setError('Failed to load prescriptions. Is the backend running?'))
      .finally(() => setLoading(false));
  }, [patient]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const activeMeds = prescriptions.filter((p) => p.is_active);
  const inactiveMeds = prescriptions.filter((p) => !p.is_active);
  const initials = patient?.full_name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <AnimatePresence>
      {patient && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(15,23,42,0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 100,
            }}
          />

          {/* Panel */}
          <motion.aside
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: '480px', maxWidth: '95vw',
              background: 'var(--surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: 'var(--shadow-xl)',
              zIndex: 101,
              display: 'flex', flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
              background: 'var(--surface)',
              position: 'sticky', top: 0, zIndex: 10,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'var(--primary-subtle)',
                  border: '2px solid var(--primary-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--primary)', fontWeight: 800, fontSize: '1.05rem',
                  flexShrink: 0,
                }}>
                  {initials}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    {patient.full_name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem', display: 'flex', gap: '0.75rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Hash size={11} /> MED-{patient.id}
                    </span>
                    <span>·</span>
                    <span>{patient.phone_number}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                id="close-patient-panel"
                style={{
                  background: 'var(--surface-3)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', padding: '0.4rem',
                  cursor: 'pointer', color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-4)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--surface-3)')}
              >
                <X size={18} />
              </button>
            </div>

            {/* Stats bar */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
              borderBottom: '1px solid var(--border)',
            }}>
              {[
                { icon: <Activity size={14} />, label: 'Total Rx', value: prescriptions.length, color: 'var(--primary)' },
                { icon: <CheckCircle2 size={14} />, label: 'Active', value: activeMeds.length, color: 'var(--teal)' },
                { icon: <Clock size={14} />, label: 'Completed', value: inactiveMeds.length, color: 'var(--text-muted)' },
              ].map((stat, i) => (
                <div key={i} style={{
                  padding: '1rem',
                  borderRight: i < 2 ? '1px solid var(--border)' : 'none',
                  textAlign: 'center',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', color: stat.color, marginBottom: '0.25rem' }}>
                    {stat.icon}
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stat.color, letterSpacing: '-0.03em', lineHeight: 1 }}>
                    {loading ? '–' : stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Body */}
            <div style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Patient info */}
              <div style={{
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '1rem',
                display: 'flex', flexDirection: 'column', gap: '0.6rem',
              }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                  Patient Info
                </div>
                {[
                  { icon: <User size={13} />, label: 'Email', value: patient.email },
                  { icon: <Activity size={13} />, label: 'Status', value: patient.is_active ? 'Active' : 'Inactive' },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>{row.icon}</span>
                    <span style={{ color: 'var(--text-muted)', minWidth: 48 }}>{row.label}:</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Medication History */}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Pill size={15} color="var(--primary)" />
                  Medication History
                </div>

                {loading && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '3rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                    Loading prescriptions…
                  </div>
                )}

                {error && !loading && (
                  <div style={{
                    padding: '1rem', background: 'var(--danger-subtle)',
                    border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-lg)',
                    display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                  }}>
                    <AlertCircle size={16} color="var(--danger)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span style={{ fontSize: '0.825rem', color: 'var(--danger)' }}>{error}</span>
                  </div>
                )}

                {!loading && !error && prescriptions.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                    <Pill size={28} style={{ marginBottom: '0.75rem', opacity: 0.4 }} />
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>No prescriptions on record</div>
                    <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>This patient has no dispensing history yet.</div>
                  </div>
                )}

                {!loading && !error && prescriptions.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {prescriptions.map((rx) => (
                      <motion.div
                        key={rx.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        style={{
                          background: rx.is_active ? 'linear-gradient(135deg, var(--teal-subtle) 0%, var(--surface) 100%)' : 'var(--surface-2)',
                          border: `1px solid ${rx.is_active ? 'var(--teal-border)' : 'var(--border)'}`,
                          borderRadius: 'var(--radius-lg)',
                          padding: '1rem 1.125rem',
                        }}
                      >
                        {/* Drug name + status */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                            {rx.drug_name}
                            {rx.dosage && (
                              <span style={{ fontWeight: 500, color: 'var(--text-secondary)', marginLeft: '0.4rem' }}>{rx.dosage}</span>
                            )}
                          </div>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                            padding: '0.2rem 0.625rem',
                            borderRadius: '100px',
                            fontSize: '0.7rem', fontWeight: 700,
                            background: rx.is_active ? 'var(--teal-subtle)' : 'var(--surface-3)',
                            color: rx.is_active ? 'var(--teal)' : 'var(--text-muted)',
                            border: `1px solid ${rx.is_active ? 'var(--teal-border)' : 'var(--border)'}`,
                            flexShrink: 0,
                          }}>
                            {rx.is_active ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                            {rx.is_active ? 'Active' : 'Completed'}
                          </span>
                        </div>

                        {/* Rx detail rows */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          {rx.frequency && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Frequency:</span> {rx.frequency}
                            </div>
                          )}
                          {rx.indication && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Indication:</span> {rx.indication}
                            </div>
                          )}
                          {rx.duration_days && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              <span style={{ color: 'var(--text-muted)' }}>Duration:</span> {rx.duration_days} days
                            </div>
                          )}
                          {rx.notes && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.25rem', lineHeight: 1.5 }}>
                              {rx.notes}
                            </div>
                          )}
                        </div>

                        {/* Footer */}
                        <div style={{ marginTop: '0.75rem', paddingTop: '0.625rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <Calendar size={11} />
                            Dispensed {formatDate(rx.dispensed_at)}
                          </div>
                          {rx.rxcui && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace', background: 'var(--surface-3)', padding: '0.15rem 0.4rem', borderRadius: 4 }}>
                              RxNorm: {rx.rxcui}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default PatientDetailPanel;
