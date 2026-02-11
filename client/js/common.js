const API_BASE = '/api';

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

const authFetch = async (url, options = {}) => {
  const token = getToken();
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || (data.errors && data.errors[0]?.msg) || 'Request failed');
  }
  return data;
};

const showMessage = (el, message, type = 'error') => {
  if (!el) return;
  el.textContent = message;
  el.className = `message ${type}`;
};

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
};
