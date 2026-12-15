'use client';
import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { api } from '@/lib/api';
import { SLOTS } from '@/lib/readings';

const COLORS = {
  morning: '#d6336c',
  after_breakfast: '#f59f00',
  after_lunch: '#2f9e44',
  after_dinner: '#1c7ed6',
};

const monthLabel = (month) =>
  new Date(month + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

// date = the selected date (YYYY-MM-DD); refresh = changes when readings change
export default function ReadingsChart({ date, refresh }) {
  const month = date.slice(0, 7);
  const [days, setDays] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api(`/chart?month=${month}`)
      .then((d) => { if (!cancelled) { setDays(d.days); setError(''); } })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [month, refresh]);

  return (
    <div className="panel">
      <h3>Glucose trend</h3>
      <p className="muted small">{monthLabel(month)} · mg/dl by time slot</p>

      {error && <div className="error">{error}</div>}

      {days && days.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📈</div>
          <p>No readings this month yet. Add some to see your trend.</p>
        </div>
      )}

      {days && days.length > 0 && (
    
        <div style={{ width: '100%', height: 320, marginTop: 8 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={days} margin={{ top: 10, right: 16, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
              <XAxis dataKey="date" tickFormatter={(d) => String(Number(d.slice(8)))} />
              <YAxis domain={['dataMin - 20', 'dataMax + 20']} allowDecimals={false} />
              <Tooltip
                labelFormatter={(d) =>
                  new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })
                }
                formatter={(value, key) => [`${value} mg/dl`, SLOTS[key]]}
              />
              <Legend formatter={(key) => SLOTS[key]} />
              {Object.keys(SLOTS).map((slot) => (
                <Line
                  key={slot}
                  type="monotone"
                  dataKey={slot}
                  stroke={COLORS[slot]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}