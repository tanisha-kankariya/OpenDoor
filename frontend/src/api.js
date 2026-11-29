const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export function getToken() {
  return localStorage.getItem('pathbridge_token') || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('pathbridge_token', token);
  } else {
    localStorage.removeItem('pathbridge_token');
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getProfile: () => request('/profile'),
  updateProfile: (payload) =>
    request('/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  getDashboard: () => request('/dashboard'),
  listOpportunities: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    if (params.sort) qs.set('sort', params.sort);
    if (params.radarOnly) qs.set('radar_only', 'true');
    const query = qs.toString();
    return request(`/opportunities${query ? `?${query}` : ''}`);
  },
  getOpportunity: (id) => request(`/opportunities/${id}`),
  checkEligibility: (id) =>
    request(`/opportunities/${id}/eligibility`, { method: 'POST' }),
  translateOpportunity: (opportunityId, language) =>
    request('/opportunities/translate', {
      method: 'POST',
      body: JSON.stringify({ opportunity_id: opportunityId, language }),
    }),
  buddyChat: (payload) =>
    request('/buddy/chat', { method: 'POST', body: JSON.stringify(payload) }),
  getSaved: () => request('/saved'),
  saveOpportunity: (id) => request(`/saved/${id}`, { method: 'POST' }),
  unsaveOpportunity: (id) => request(`/saved/${id}`, { method: 'DELETE' }),
  getApplications: () => request('/applications'),
  updateApplication: (payload) =>
    request('/applications', { method: 'POST', body: JSON.stringify(payload) }),
  getDocuments: () => request('/documents'),
  toggleDocument: (payload) =>
    request('/documents', { method: 'POST', body: JSON.stringify(payload) }),
  uploadDocument: async (formData) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/documents/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error((data && (data.detail || data.message)) || 'Upload failed.');
    }
    return data;
  },
  downloadDocument: async (storedName, originalName) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/documents/file/${encodeURIComponent(storedName)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Unable to download file.');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = originalName || storedName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
  deleteDocumentFile: (documentName) =>
    request(`/documents/upload?document_name=${encodeURIComponent(documentName)}`, {
      method: 'DELETE',
    }),
  deleteDocument: (documentName) =>
    request(`/documents?document_name=${encodeURIComponent(documentName)}`, {
      method: 'DELETE',
    }),
  getReminders: () => request('/reminders'),
  createReminder: (payload) =>
    request('/reminders', { method: 'POST', body: JSON.stringify(payload) }),
  deleteReminder: (oppId) =>
    request(`/reminders/${oppId}`, { method: 'DELETE' }),
};
