import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';
import { setAuthCookie } from '@/lib/auth';

export async function POST(request) {
  const { email, password } = await request.json();
  if (!email || !password)
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  const user = rows[0];
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });

  const res = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
  setAuthCookie(res, user.id);
  return res;
}