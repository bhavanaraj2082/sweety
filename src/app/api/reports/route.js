import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserId } from '@/lib/auth';
import { isValidDate } from '@/lib/readings';

const iso = (d) => d.toISOString().slice(0, 10);

async function summary(userId, from, to) {
  const { rows } = await pool.query(
    `SELECT MAX(value) AS highest, MIN(value) AS lowest,
            ROUND(AVG(value)::numeric, 1) AS average, COUNT(*)::int AS count
     FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]
  );
  const r = rows[0];
  return {
    from, to,
    count: r.count,
    highest: r.highest,                                    // null when no readings
    lowest: r.lowest,
    average: r.average === null ? null : Number(r.average),
  };
}

// GET /api/reports?date=2026-10-15
export async function GET(request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });

  const date = new URL(request.url).searchParams.get('date');
  if (!isValidDate(date))
    return NextResponse.json({ error: 'Please provide a valid date (YYYY-MM-DD).' }, { status: 400 });

  const [y, m] = date.split('-').map(Number);
  const monthStart = `${y}-${String(m).padStart(2, '0')}-01`;
  const prevStart = iso(new Date(Date.UTC(y, m - 2, 1)));
  const prevEnd = iso(new Date(Date.UTC(y, m - 1, 0))); // day 0 = last day of previous month

  const [daily, monthToDate, previousMonth, list] = await Promise.all([
    summary(userId, date, date),
    summary(userId, monthStart, date),
    summary(userId, prevStart, prevEnd),
    pool.query(
      'SELECT id, slot, value FROM readings WHERE user_id=$1 AND reading_date=$2 ORDER BY id',
      [userId, date]
    ),
  ]);

  return NextResponse.json({
    date,
    daily: { ...daily, readings: list.rows },
    monthToDate,
    previousMonth,
  });
}