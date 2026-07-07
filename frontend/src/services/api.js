const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

let token = localStorage.getItem('job_tracker_token');

export function setToken(value) {
  token = value;
  localStorage.setItem('job_tracker_token', value);
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message ?? 'Request failed');
  }

  return payload;
}

export const api = {
  stats: () => request('/stats'),
  applications: (params = {}) => request(`/job-offers?${new URLSearchParams(params)}`),
  createApplication: (data) => request('/job-offers', { method: 'POST', body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/job-offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  reminders: () => request('/reminders'),
};

