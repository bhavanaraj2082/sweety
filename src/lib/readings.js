export const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

// Today as YYYY-MM-DD in local time
export const todayStr = () => new Date().toLocaleDateString('en-CA');

export function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

// Checks that need no database. Returns { value?, slot?, date? }; empty object = valid
export function validateReading({ value, slot, date }) {
  const errors = {};

  if (value === undefined || value === null || String(value).trim() === '') {
    errors.value = 'Please enter a glucose value.';
  } else {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 40 || n > 600)
      errors.value = 'Value must be between 40 and 600 mg/dl.';
  }

  if (!SLOTS[slot]) errors.slot = 'Please choose a valid time slot.';

  if (!isValidDate(date)) errors.date = 'Please enter a valid date.';
  else if (date > todayStr()) errors.date = 'Date cannot be in the future.';

  return errors;
}