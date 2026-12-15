export const NAME_MAX = 100;
export const EMAIL_MAX = 255;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72; // bcrypt ignores anything after 72 bytes

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[\p{L}][\p{L}\s.'-]*$/u; // letters, spaces, . ' -

// Returns an object like { name: '...', email: '...' }. Empty object = valid.
export function validateRegister({ name = '', email = '', password = '', confirm } = {}) {
  const errors = {};
  const n = String(name).trim();
  const e = String(email).trim();
  const p = String(password);

  if (!n) errors.name = 'Name is required.';
  else if (n.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (n.length > NAME_MAX) errors.name = `Name must be at most ${NAME_MAX} characters.`;
  else if (!NAME_RE.test(n)) errors.name = 'Name can contain only letters, spaces, . - and \'.';

  if (!e) errors.email = 'Email is required.';
  else if (e.length > EMAIL_MAX) errors.email = 'Email is too long.';
  else if (!EMAIL_RE.test(e)) errors.email = 'Please enter a valid email address.';

  if (!p) errors.password = 'Password is required.';
  else if (p.length < PASSWORD_MIN) errors.password = `Password must be at least ${PASSWORD_MIN} characters.`;
  else if (p.length > PASSWORD_MAX) errors.password = `Password must be at most ${PASSWORD_MAX} characters.`;
  else if (!/[A-Za-z]/.test(p) || !/\d/.test(p))
    errors.password = 'Password must contain at least one letter and one number.';

  // Only the browser sends "confirm"; the server skips this check
  if (confirm !== undefined && !errors.password && p !== confirm)
    errors.confirm = 'Passwords do not match.';

  return errors;
}

export function validateLogin({ email = '', password = '' } = {}) {
  const errors = {};
  if (!String(email).trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(String(email).trim())) errors.email = 'Please enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

// 0 to 4, for the strength bar
export function passwordStrength(p = '') {
  let s = 0;
  if (p.length >= PASSWORD_MIN) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}