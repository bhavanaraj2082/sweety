import pool from './db';
import { SLOTS } from './readings';

// Rules that need the database. Returns an error message, or null if OK.
// excludeId = the reading being edited (0 when creating), so it isn't counted against itself.
export async function checkRules(userId, { date, slot }, excludeId = 0) {
  const count = await pool.query(
    'SELECT COUNT(*)::int AS c FROM readings WHERE user_id=$1 AND reading_date=$2 AND id <> $3',
    [userId, date, excludeId]
  );
  if (count.rows[0].c >= 4) return 'You can add only 4 readings per day.';

  const dup = await pool.query(
    'SELECT 1 FROM readings WHERE user_id=$1 AND reading_date=$2 AND slot=$3 AND id <> $4',
    [userId, date, slot, excludeId]
  );
  if (dup.rows.length) {
    const label = SLOTS[slot];
    const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
    return `You already have ${article} ${label} reading for this date.`;
  }
  return null;
}