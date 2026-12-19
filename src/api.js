/* Browser calls only PrimeMatrix's Laravel API. Registrar secrets must never reach this file. */
const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const demoMode = import.meta.env.PROD
  ? import.meta.env.VITE_DEMO_MODE === 'true'
  : import.meta.env.VITE_DEMO_MODE !== 'false';

function xsrfToken() {
  const entry = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='));
  return entry ? decodeURIComponent(entry.split('=').slice(1).join('=')) : '';
}

async function request(path, options = {}) {
  if (options.method && options.method !== 'GET') {
    await fetch('/sanctum/csrf-cookie', { credentials: 'include', headers: { Accept: 'application/json' } });
  }
  const response = await fetch(`${apiBase}${path}`, {
    credentials: 'include',
    ...options,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(xsrfToken() ? { 'X-XSRF-TOKEN': xsrfToken() } : {}), ...(options.headers || {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status}).`);
  return payload;
}

export const api = {
  searchDomains: (name) => request('/domains/search', { method: 'POST', body: JSON.stringify({ name }) }),
  pricing: () => request('/pricing/domains'),
  register: (order) => request('/orders/domains', { method: 'POST', body: JSON.stringify(order) }),
  startPayment: (data) => request('/payments/checkout', { method: 'POST', body: JSON.stringify(data) }),
  login: (credentials) => request('/login', { method: 'POST', body: JSON.stringify(credentials) }),
  registerCustomer: (details) => request('/register', { method: 'POST', body: JSON.stringify(details) }),
  forgotPassword: (email) => request('/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (details) => request('/reset-password', { method: 'POST', body: JSON.stringify(details) }),
  dashboard: () => request('/customer/dashboard'),
  admin: () => request('/admin/dashboard'),
};
