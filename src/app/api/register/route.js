import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';
import { setAuthCookie } from '@/lib/auth';

export async function POST(request) {
  const { name, email, password } = await request.json();

  if (!name || !name.trim())
    return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 });
  if (!password || password.length < 6)
    return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });

  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name.trim(), email.toLowerCase(), hash]
    );
    const res = NextResponse.json({ user: rows[0] }, { status: 201 });
    setAuthCookie(res, rows[0].id);
    return res;
  } catch (err) {
    if (err.code === '23505')
      return NextResponse.json({ error: 'Email is already registered.' }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}