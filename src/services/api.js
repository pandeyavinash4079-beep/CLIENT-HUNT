import { handleStaticFallback } from './staticFallback';

const API_BASE = '/api';

export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const fetchOptions = {
    method,
    credentials: 'include',
    headers: {
      ...headers,
    },
  };

  if (body !== undefined) {
    fetchOptions.headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, fetchOptions);
  } catch {
    return handleStaticFallback(path, options, ApiError);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    // Deployed on static CDN without /api backend server — fall back cleanly to static client store
    return handleStaticFallback(path, options, ApiError);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = { success: false, message: 'Unexpected server response.' };
  }

  if (!res.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${res.status}`,
      res.status,
      data?.errors || null
    );
  }

  return data;
}

export const api = {
  auth: {
    me: () => request('/auth/me'),
    register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: payload }),
    changePassword: (payload) => request('/auth/password', { method: 'PUT', body: payload }),
  },
  products: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      if (params.category && params.category !== 'All') qs.set('category', params.category);
      if (params.search) qs.set('search', params.search);
      if (params.size && params.size !== 'All') qs.set('size', params.size);
      if (params.color && params.color !== 'All') qs.set('color', params.color);
      if (params.minPrice) qs.set('minPrice', String(params.minPrice));
      if (params.maxPrice) qs.set('maxPrice', String(params.maxPrice));
      if (params.sort) qs.set('sort', params.sort);
      if (params.inStock) qs.set('inStock', 'true');
      if (params.featured) qs.set('featured', 'true');
      const query = qs.toString();
      return request(`/products${query ? `?${query}` : ''}`);
    },
    categories: () => request('/products/categories'),
    detail: (idOrSlug) => request(`/products/${encodeURIComponent(idOrSlug)}`),
    create: (payload) => request('/products', { method: 'POST', body: payload }),
    update: (id, payload) => request(`/products/${id}`, { method: 'PATCH', body: payload }),
    updateVariantStock: (variantId, stock) =>
      request(`/products/variants/${variantId}/stock`, { method: 'PATCH', body: { stock } }),
    remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  },
  cart: {
    get: () => request('/cart'),
    addItem: (payload) => request('/cart/items', { method: 'POST', body: payload }),
    updateItem: (itemId, quantity) =>
      request(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } }),
    removeItem: (itemId) => request(`/cart/items/${itemId}`, { method: 'DELETE' }),
    clear: () => request('/cart', { method: 'DELETE' }),
    applyPromo: (code) => request('/cart/promo', { method: 'POST', body: { code } }),
    removePromo: () => request('/cart/promo', { method: 'DELETE' }),
  },
  orders: {
    create: (payload) => request('/orders', { method: 'POST', body: payload }),
    list: () => request('/orders'),
    detail: (orderNumber) => request(`/orders/${encodeURIComponent(orderNumber)}`),
  },
};

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}
