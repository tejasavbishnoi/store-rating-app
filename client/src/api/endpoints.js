import api from './client';

/** Drop empty values so they aren't sent as ?name=&email= */
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

const unwrap = (res) => res.data;

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then(unwrap),
  signup: (data) => api.post('/auth/signup', data).then(unwrap),
  me: () => api.get('/auth/me').then(unwrap),
  changePassword: (data) => api.patch('/auth/password', data).then(unwrap),
};

export const adminApi = {
  stats: () => api.get('/admin/stats').then(unwrap),
  listUsers: (params) => api.get('/admin/users', { params: clean(params) }).then(unwrap),
  getUser: (id) => api.get(`/admin/users/${id}`).then(unwrap),
  createUser: (data) => api.post('/admin/users', data).then(unwrap),
  listStores: (params) => api.get('/admin/stores', { params: clean(params) }).then(unwrap),
  createStore: (data) => api.post('/admin/stores', data).then(unwrap),
  availableOwners: () => api.get('/admin/owners/available').then(unwrap),
};

export const storeApi = {
  list: (params) => api.get('/stores', { params: clean(params) }).then(unwrap),
  rate: (storeId, rating) => api.put(`/stores/${storeId}/rating`, { rating }).then(unwrap),
};

export const ownerApi = {
  dashboard: (params) => api.get('/owner/dashboard', { params: clean(params) }).then(unwrap),
};
