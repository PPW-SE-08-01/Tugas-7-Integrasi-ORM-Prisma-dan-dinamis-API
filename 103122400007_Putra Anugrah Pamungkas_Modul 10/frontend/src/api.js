const BASE_URL = 'http://localhost:3001';

function extractMessage(data, status) {
  const message = data?.message;

  if (Array.isArray(message)) {
    return message.join(', ');
  }
  if (typeof message === 'string') {
    return message;
  }
  if (message && typeof message === 'object') {
    if (Array.isArray(message.message)) {
      return message.message.join(', ');
    }
    if (typeof message.message === 'string') {
      return message.message;
    }
  }
  return `Permintaan gagal (${status})`;
}

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error(`Tidak dapat terhubung ke backend di ${BASE_URL}`);
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(extractMessage(data, response.status));
  }

  return data;
}

export function fetchTasks() {
  return request('/tasks');
}

export function createTask(payload) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTask(id, payload) {
  return request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, { method: 'DELETE' });
}
