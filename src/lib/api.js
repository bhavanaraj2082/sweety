export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Cannot reach the server.');
  }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}