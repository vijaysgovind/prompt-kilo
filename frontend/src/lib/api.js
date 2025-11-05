const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function listTodos(params = {}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.priority) qs.set('priority', params.priority);
  if (typeof params.completed === 'boolean') qs.set('completed', String(params.completed));
  if (params.due_before) qs.set('due_before', params.due_before);
  const suffix = qs.toString() ? '?' + qs.toString() : '';
  return request('/api/todos' + suffix);
}

export function createTodo(data) {
  return request('/api/todos', { method: 'POST', body: JSON.stringify(data) });
}

export function updateTodo(id, data) {
  return request('/api/todos/' + id, { method: 'PATCH', body: JSON.stringify(data) });
}

export function deleteTodo(id) {
  return request('/api/todos/' + id, { method: 'DELETE' });
}
