const SESSION_KEY = 'elvora_active_user_v1';

export function getSavedUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  if (!user) {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  const serialized = JSON.stringify(user);
  sessionStorage.setItem(SESSION_KEY, serialized);
  localStorage.setItem(SESSION_KEY, serialized);
}

async function request(path, options = {}, user = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (user) {
    headers['X-User-Role'] = user.role;
    headers['X-User-Id'] = user.id;
  }

  const res = await fetch(path, {
    ...options,
    headers
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || `Permintaan gagal (${res.status})`);
  }
  return payload;
}

export const api = {
  getDemoUsers: () => request('/api/auth/users'),
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),
  fetchData: (user) => request('/api/data', {}, user),
  createItem: (user, body) =>
    request('/api/barang', { method: 'POST', body: JSON.stringify(body) }, user),
  updateItem: (user, id, body) =>
    request(`/api/barang/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }, user),
  deleteItem: (user, id) =>
    request(`/api/barang/${encodeURIComponent(id)}`, { method: 'DELETE' }, user),
  createPartner: (user, kind, body) =>
    request(`/api/${kind}`, { method: 'POST', body: JSON.stringify(body) }, user),
  updatePartner: (user, kind, id, body) =>
    request(`/api/${kind}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }, user),
  deletePartner: (user, kind, id) =>
    request(`/api/${kind}/${encodeURIComponent(id)}`, { method: 'DELETE' }, user),
  createPurchase: (user, body) =>
    request('/api/pembelian', { method: 'POST', body: JSON.stringify(body) }, user),
  createSale: (user, body) =>
    request('/api/penjualan', { method: 'POST', body: JSON.stringify(body) }, user),
  createPriceSetting: (user, body) =>
    request('/api/penetapan-harga', { method: 'POST', body: JSON.stringify(body) }, user),
  getStockMutations: (user, itemId) =>
    request(`/api/stock-mutations/${encodeURIComponent(itemId)}`, {}, user),
  resetData: (user) =>
    request('/api/reset', { method: 'POST', body: JSON.stringify({}) }, user)
};

