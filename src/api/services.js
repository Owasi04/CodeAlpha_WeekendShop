import apiClient from './client';

export const productsApi = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== '' && value !== 'all')
    );
    const { data } = await apiClient.get('/products', { params: cleanParams });
    return data;
  },

  async categories() {
    const { data } = await apiClient.get('/products/categories');
    return data.data || [];
  },

  async getById(id) {
    try {
      const { data } = await apiClient.get(`/products/${id}`);
      return data;
    } catch (err) {
      if (err.status === 404) {
        const { data: list } = await apiClient.get('/products');
        const items = Array.isArray(list) ? list : list?.data || [];
        const match = items.find((p) => p._id === id || p.slug === id);
        if (match) return match;
      }
      throw err;
    }
  }
};

export const authApi = {
  async login(credentials) {
    const { data } = await apiClient.post('/auth/login', credentials);
    return data;
  },

  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  async logout() {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.patch('/auth/me', payload);
    return data;
  }
};

export const ordersApi = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== '' && value !== 'all')
    );
    const { data } = await apiClient.get('/orders', { params: cleanParams });
    return data;
  },

  async getById(id) {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data;
  },

  async create(payload, idempotencyKey) {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
    const { data } = await apiClient.post('/orders', payload, { headers });
    return data;
  },

  async cancel(id) {
    const { data } = await apiClient.patch(`/orders/${id}/cancel`);
    return data;
  }
};

export const contactApi = {
  async submit(payload) {
    const { data } = await apiClient.post('/contact', payload);
    return data;
  }
};
