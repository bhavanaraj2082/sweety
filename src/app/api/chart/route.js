import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserId } from '@/lib/auth';

// GET /api/chart?month=2026-12
// Returns one object per day that has readings: { date, morning, after_breakfast, ... }
export async function GET(request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });

  const month = new URL(request.url).searchParams.get('month') || '';
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  if (!m)
    return NextResponse.json({ error: 'Please provide a month (YYYY-MM).' }, { status: 400 });

  const y = Number(m[1]);
  const mo = Number(m[2]);
  const from = `${month}-01`;
  const to = new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10); // last day of month

  const { rows } = await pool.query(
    `SELECT reading_date, slot, value FROM readings
     WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, id`,
    [userId, from, to]
  );

  // Group the rows by date
  const byDate = {};
  for (const r of rows) {
    byDate[r.reading_date] = byDate[r.reading_date] || { date: r.reading_date };
    byDate[r.reading_date][r.slot] = r.value;
  }

  return NextResponse.json({ month, days: Object.values(byDate) });
}