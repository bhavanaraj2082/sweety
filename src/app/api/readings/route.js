import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserId } from '@/lib/auth';
import { validateReading, isValidDate } from '@/lib/readings';
import { checkRules } from '@/lib/readingRules';

const bad = (error, status = 400) => NextResponse.json({ error }, { status });

// LIST: your own readings, paginated.
// GET /api/readings?page=1&limit=20   (optional: &date=YYYY-MM-DD)
export async function GET(request) {
  const userId = await getUserId();
  if (!userId) return bad('Please log in.', 401);

  const sp = new URL(request.url).searchParams;
  const date = sp.get('date');

  // Safe defaults: page >= 1, limit between 1 and 100
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '20', 10) || 20));
  const offset = (page - 1) * limit;

  const params = [userId];
  let where = 'user_id=$1';
  if (date) {
    if (!isValidDate(date)) return bad('Please enter a valid date.');
    params.push(date);
    where += ` AND reading_date=$${params.length}`;
  }

  const total = (
    await pool.query(`SELECT COUNT(*)::int AS c FROM readings WHERE ${where}`, params)
  ).rows[0].c;

  const { rows } = await pool.query(
    `SELECT id, reading_date, slot, value FROM readings
     WHERE ${where}
     ORDER BY reading_date DESC, id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );

  return NextResponse.json({
    data: rows,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

// CREATE
export async function POST(request) {
  const userId = await getUserId();
  if (!userId) return bad('Please log in.', 401);

  let body;
  try { body = await request.json(); } catch { return bad('Invalid request.'); }

  const errors = validateReading(body);
  const first = Object.values(errors)[0];
  if (first) return bad(first);

  const ruleError = await checkRules(userId, body);
  if (ruleError) return bad(ruleError);

  try {
    const { rows } = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1,$2,$3,$4) RETURNING id, reading_date, slot, value`,
      [userId, body.date, body.slot, Number(body.value)]
    );
    return NextResponse.json(rows[0], { status: 201 });
  } catch (err) {
    console.error(err);
    return bad('Something went wrong.', 500);
  }
}