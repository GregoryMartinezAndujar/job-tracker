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

function uploadForm(url, file, name, category) {
  const formData = new FormData();
  formData.append('file', file);
  if (name) formData.append('name', name);
  if (category) formData.append('category', category);

  return fetch(url, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  }).then(async (res) => {
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(payload.message ?? 'Upload failed');
    return payload;
  });
}

export function uploadDocument(applicationId, file, name, category) {
  return uploadForm(`${API_URL}/job-offers/${applicationId}/documents`, file, name, category);
}

export function uploadUserFile(file, name, category) {
  return uploadForm(`${API_URL}/user-files`, file, name, category);
}

export const api = {
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/me'),
  stats: () => request('/stats'),
  applications: (params = {}) => request(`/job-offers?${new URLSearchParams(params)}`),
  createApplication: (data) => request('/job-offers', { method: 'POST', body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/job-offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteApplication: (id) => request(`/job-offers/${id}`, { method: 'DELETE' }),
  checkLink: (id) => request(`/job-offers/${id}/check-link`, { method: 'POST' }),
  reminders: () => request('/reminders'),
  createReminder: (data) => request('/reminders', { method: 'POST', body: JSON.stringify(data) }),
  completeReminder: (id) => request(`/reminders/${id}/complete`, { method: 'PATCH' }),
  companies: () => request('/companies'),
  createCompany: (data) => request('/companies', { method: 'POST', body: JSON.stringify(data) }),
  updateCompany: (id, data) => request(`/companies/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  allDocuments: (params = {}) => request(`/documents?${new URLSearchParams(params)}`),
  portals: () => request('/portals'),
  createPortal: (data) => request('/portals', { method: 'POST', body: JSON.stringify(data) }),
  updatePortal: (id, data) => request(`/portals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePortal: (id) => request(`/portals/${id}`, { method: 'DELETE' }),
  documentCategories: () => request('/documents/categories'),
  getDocuments: (applicationId) => request(`/job-offers/${applicationId}/documents`),
  deleteDocument: (id) => request(`/documents/${id}`, { method: 'DELETE' }),
  downloadCategoryUrl: (category) => `/api/documents/download-category/${encodeURIComponent(category)}`,
};

