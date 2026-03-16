// src/services/api.js
const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Helper : headers avec JWT si disponible
const authHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Helper : gestion des erreurs
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Une erreur est survenue');
  }
  return response.json();
};

// ======================
// API User endpoints
// ======================
export const userAPI = {
  register: async (firstName, name, email, password) => {
    const response = await fetch(`${API_BASE_URL}/users/register`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        first_name: firstName,
        name,
        email,
        password,
        consent_given: true,
      }),
    });
    return handleResponse(response);
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  getMe: async () => {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  updateMe: async (data) => {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  getAllUsers: async () => {
    const response = await fetch(`${API_BASE_URL}/users/`, {
      method: 'GET',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  getUserById: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'GET',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  deleteUser: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },
};

// ======================
// API Audit endpoints
// ======================
export const auditAPI = {
  createAudit: async (target, runPerplexity = true) => {
    const response = await fetch(`${API_BASE_URL}/audit/audits`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ target, run_perplexity: runPerplexity }),
    });
    return handleResponse(response);
  },

  getAudits: async () => {
    const response = await fetch(`${API_BASE_URL}/audit/audits`, {
      method: 'GET',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  getAudit: async (site) => {
    const response = await fetch(`${API_BASE_URL}/audit/audits/${encodeURIComponent(site)}`, {
      method: 'GET',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },

  deleteAudit: async (site) => {
    const response = await fetch(`${API_BASE_URL}/audit/audits/${encodeURIComponent(site)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return handleResponse(response);
  },
};
