'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { SLOTS } from '@/lib/readings';

const PAGE_SIZE = 10;

const fmt = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// refresh = changes when readings change, so the table reloads
export default function ReadingsHistory({ refresh }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api(`/readings?page=${page}&limit=${PAGE_SIZE}`)
      .then((res) => {
        if (cancelled) return;
        // e.g. the last row on the last page was deleted: go back one page
        if (res.totalPages > 0 && page > res.totalPages) setPage(res.totalPages);
        else { setResult(res); setError(''); }
      })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [page, refresh]);

  return (
    <div className="panel">
      <h3>All readings</h3>
      <p className="muted small">
        {result ? `${result.total} readings in total` : 'Loading...'}
      </p>

      {error && <div className="error">{error}</div>}

      {result && result.total === 0 && (
        <div className="empty">
          <div className="empty-icon">📝</div>
          <p>You have not added any readings yet.</p>
        </div>
      )}

      {result && result.total > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Time slot</th><th>Value (mg/dl)</th></tr>
              </thead>
              <tbody>
                {result.data.map((r) => (
                  <tr key={r.id}>
                    <td>{fmt(r.reading_date)}</td>
                    <td>{SLOTS[r.slot]}</td>
                    <td><strong>{r.value}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pager">
            <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              ← Previous
            </button>
            <span className="muted small" style={{ margin: 0 }}>
              Page {result.page} of {result.totalPages}
            </span>
            <button
              className="btn btn-outline btn-sm"
              disabled={page >= result.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}