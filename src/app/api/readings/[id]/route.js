import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserId } from '@/lib/auth';
import { validateReading } from '@/lib/readings';
import { checkRules } from '@/lib/readingRules';

const bad = (error, status = 400) => NextResponse.json({ error }, { status });

// EDIT
export async function PUT(request, { params }) {
  const userId = await getUserId();
  if (!userId) return bad('Please log in.', 401);

  const id = Number((await params).id);
  if (!Number.isInteger(id)) return bad('Reading not found.', 404);

  let body;
  try { body = await request.json(); } catch { return bad('Invalid request.'); }

  // The reading must belong to this user
  const own = await pool.query('SELECT id FROM readings WHERE id=$1 AND user_id=$2', [id, userId]);
  if (!own.rows.length) return bad('Reading not found.', 404);

  const errors = validateReading(body);
  const first = Object.values(errors)[0];
  if (first) return bad(first);

  const ruleError = await checkRules(userId, body, id);
  if (ruleError) return bad(ruleError);

  const { rows } = await pool.query(
    `UPDATE readings SET reading_date=$1, slot=$2, value=$3
     WHERE id=$4 AND user_id=$5 RETURNING id, reading_date, slot, value`,
    [body.date, body.slot, Number(body.value), id, userId]
  );
  return NextResponse.json(rows[0]);
}

// DELETE
export async function DELETE(request, { params }) {
  const userId = await getUserId();
  if (!userId) return bad('Please log in.', 401);

  const id = Number((await params).id);
  if (!Number.isInteger(id)) return bad('Reading not found.', 404);

  const { rowCount } = await pool.query('DELETE FROM readings WHERE id=$1 AND user_id=$2', [id, userId]);
  if (!rowCount) return bad('Reading not found.', 404);
  return new NextResponse(null, { status: 204 });
}