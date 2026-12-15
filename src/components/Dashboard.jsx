'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { SLOTS, todayStr, validateReading } from '@/lib/readings';
import { useAuth } from './AuthProvider';
import ReadingsChart from './ReadingsChart';
import ReadingsHistory from './ReadingsHistory';

const fmt = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const range = (from, to) => (from === to ? fmt(from) : `${fmt(from)} – ${fmt(to)}`);

/* ---------- Popup styles (inline, so they always work) ---------- */
const S = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 1000, padding: 20,
    background: 'rgba(33,37,41,.55)', backdropFilter: 'blur(2px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  card: {
    background: '#fff', width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto',
    borderRadius: 16, padding: '26px 24px', boxShadow: '0 20px 50px rgba(0,0,0,.28)',
  },
  close: {
    position: 'absolute', top: 10, right: 14, background: 'none', border: 0,
    fontSize: 26, lineHeight: 1, color: '#868e96', cursor: 'pointer',
  },
  toast: {
    position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 1100,
    background: '#212529', color: '#fff', padding: '12px 20px', borderRadius: 10,
    fontSize: 14, fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,.25)',
  },
  deleteBtn: { background: '#e03131', color: '#fff', borderColor: '#e03131' },
};

function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={S.overlay} onClick={onClose}>
      <div
        style={{ ...S.card, position: 'relative' }}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button style={S.close} onClick={onClose} aria-label="Close">×</button>
        {children}
      </div>
    </div>
  );
}

function Stats({ title, data }) {
  return (
    <div className="panel">
      <h3>{title}</h3>
      <p className="muted small">{range(data.from, data.to)}</p>
      {data.count === 0 ? (
        <div className="empty">
          <div className="empty-icon">🩸</div>
          <p>No readings for this period yet.</p>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat"><span>Highest</span><strong>{data.highest}</strong></div>
          <div className="stat"><span>Lowest</span><strong>{data.lowest}</strong></div>
          <div className="stat"><span>Average</span><strong>{data.average.toFixed(1)}</strong></div>
          <div className="stat"><span>Readings</span><strong>{data.count}</strong></div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [viewDate, setViewDate] = useState(todayStr()); // date shown in the reports
  const [report, setReport] = useState(null);

  // form popup
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ date: todayStr(), slot: 'morning', value: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  // delete popup
  const [toDelete, setToDelete] = useState(null);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [pageError, setPageError] = useState('');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  const loadReport = useCallback(async () => {
    if (!viewDate) return;
    try {
      setPageError('');
      setReport(await api(`/reports?date=${viewDate}`));
    } catch (e) {
      setPageError(e.message);
    }
  }, [viewDate]);

  useEffect(() => {
    if (user) loadReport();
  }, [user, loadReport]);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  /* ---------- form popup ---------- */
  function openAdd() {
    setEditingId(null);
    setForm({ date: viewDate, slot: 'morning', value: '' });
    setErrors({});
    setServerError('');
    setShowForm(true);
  }

  function openEdit(r) {
    setEditingId(r.id);
    setForm({ date: viewDate, slot: r.slot, value: String(r.value) });
    setErrors({});
    setServerError('');
    setShowForm(true);
  }

  const closeForm = useCallback(() => {
    if (!busy) setShowForm(false);
  }, [busy]);

  const change = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' });
    setServerError('');
  };

  async function submit(e) {
    e.preventDefault();
    const errs = validateReading(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setServerError('');
    try {
      const body = { date: form.date, slot: form.slot, value: Number(form.value) };
      const wasEditing = !!editingId;
      if (wasEditing) await api(`/readings/${editingId}`, { method: 'PUT', body });
      else await api('/readings', { method: 'POST', body });

      setShowForm(false);
      if (form.date !== viewDate) setViewDate(form.date); // reload happens via effect
      else await loadReport();
      showToast(wasEditing ? 'Reading updated.' : 'Reading saved.');
    } catch (err) {
      setServerError(err.message); // shown inside the popup
    } finally {
      setBusy(false);
    }
  }

  /* ---------- delete popup ---------- */
  const closeDelete = useCallback(() => {
    if (!busy) setToDelete(null);
  }, [busy]);

  async function confirmDelete() {
    setBusy(true);
    try {
      await api(`/readings/${toDelete.id}`, { method: 'DELETE' });
      setToDelete(null);
      await loadReport();
      showToast('Reading deleted.');
    } catch (err) {
      setToDelete(null);
      setPageError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user) return <p className="center-msg">Loading...</p>;

  return (
    <main className="container page">
      {/* ---------- Top bar ---------- */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>Hello, {user.name} 👋</h2>
          <p className="muted" style={{ margin: 0 }}>Add your readings and see how your numbers look.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={openAdd}>+ Add reading</button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 22, flexWrap: 'wrap' }}>
        <label htmlFor="viewDate" style={{ margin: 0 }}>Showing reports for</label>
        <input
          id="viewDate"
          type="date"
          value={viewDate}
          max={todayStr()}
          onChange={(e) => e.target.value && setViewDate(e.target.value)}
          style={{ width: 'auto', margin: 0 }}
        />
      </div>

      {pageError && <div className="error">{pageError}</div>}

      {/* ---------- Daily report + list ---------- */}
      {report && (
        <>
          <div className="dash-grid two" style={{ marginTop: 20 }}>
            <Stats title="Daily report" data={report.daily} />

            <div className="panel">
              <h3>Readings on {fmt(report.date)}</h3>
              {report.daily.readings.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">📝</div>
                  <p>No readings added for this day.</p>
                </div>
              ) : (
                report.daily.readings.map((r) => (
                  <div className="reading-row" key={r.id}>
                    <div>
                      <span className="slot-name">{SLOTS[r.slot]}</span>
                      <strong className="reading-val">{r.value}</strong>
                      <span className="muted small"> mg/dl</span>
                    </div>
                    <div className="row-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>Edit</button>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ color: '#c92a2a', borderColor: '#c92a2a' }}
                        onClick={() => setToDelete(r)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ---------- Month reports ---------- */}
          <div className="dash-grid two">
            <Stats title="Month to date" data={report.monthToDate} />
            <Stats title="Previous month" data={report.previousMonth} />
          </div>

          {/* ---------- Chart + paginated history ---------- */}
          <ReadingsChart date={viewDate} refresh={report} />
          <ReadingsHistory refresh={report} />
        </>
      )}

      {/* ---------- POPUP: add / edit reading ---------- */}
      {showForm && (
        <Modal onClose={closeForm}>
          <h3 style={{ marginBottom: 2 }}>{editingId ? 'Edit reading' : 'Add a reading'}</h3>
          <p className="muted small">Up to 4 readings per day, one per time slot.</p>

          <form onSubmit={submit} noValidate>
            <label htmlFor="date">Date</label>
            <input
              id="date" name="date" type="date" value={form.date} max={todayStr()}
              onChange={change} className={errors.date ? 'invalid' : ''}
            />
            {errors.date && <div className="field-error">{errors.date}</div>}

            <label htmlFor="slot">Time slot</label>
            <select id="slot" name="slot" value={form.slot} onChange={change} className={errors.slot ? 'invalid' : ''}>
              {Object.entries(SLOTS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            {errors.slot && <div className="field-error">{errors.slot}</div>}

            <label htmlFor="value">Glucose value (mg/dl)</label>
            <input
              id="value" name="value" type="number" inputMode="numeric" step="1" autoFocus
              value={form.value} onChange={change} placeholder="e.g. 110"
              className={errors.value ? 'invalid' : ''}
            />
            {errors.value && <div className="field-error">{errors.value}</div>}

            {serverError && <div className="error">{serverError}</div>}

            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={closeForm} disabled={busy}>
                Cancel
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                {busy ? 'Saving...' : editingId ? 'Update' : 'Save reading'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ---------- POPUP: delete confirmation ---------- */}
      {toDelete && (
        <Modal onClose={closeDelete}>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 56, height: 56, margin: '0 auto 12px', borderRadius: '50%',
                background: '#fff0f6', fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              🗑️
            </div>
            <h3 style={{ marginBottom: 8 }}>Delete this reading?</h3>
            <p className="muted" style={{ margin: '0 0 20px', lineHeight: 1.5 }}>
              {SLOTS[toDelete.slot]} · <strong>{toDelete.value} mg/dl</strong>
              <br />This can&apos;t be undone.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={closeDelete} disabled={busy}>
                Cancel
              </button>
              <button className="btn" style={{ flex: 1, ...S.deleteBtn }} onClick={confirmDelete} disabled={busy}>
                {busy ? 'Deleting...' : 'Yes, delete'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ---------- Toast ---------- */}
      {toast && <div style={S.toast}>✓ {toast}</div>}
    </main>
  );
}