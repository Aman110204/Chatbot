const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

// ─── Chat ──────────────────────────────────────────────────────────────────
export const sendMessage = (message, sessionId) =>
  request('/chat', { method: 'POST', body: JSON.stringify({ message, sessionId }) });

export const resetSession = (sessionId) =>
  request(`/chat/${sessionId}`, { method: 'DELETE' });

// ─── QA entries ────────────────────────────────────────────────────────────
export const getQaEntries = () => request('/qa');

export const createQaEntry = (body) =>
  request('/qa', { method: 'POST', body: JSON.stringify(body) });

export const updateQaEntry = (id, body) =>
  request(`/qa/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteQaEntry = (id) =>
  request(`/qa/${id}`, { method: 'DELETE' });
