import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserId } from '@/lib/auth';

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });

  const { rows } = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [userId]);
  if (!rows.length) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  return NextResponse.json({ user: rows[0] });
}