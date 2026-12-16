import { api } from './api.js';

const data = (response) => response.data;
const BASE = '/applications';

export const applicationService = {
  list: (params, signal) => api.get(BASE, { params, signal }).then(data),
  stats: (signal) => api.get(`${BASE}/stats`, { signal }).then(data),
  get: (id, signal) => api.get(`${BASE}/${id}`, { signal }).then(data),
  create: (values) => api.post(BASE, values).then(data),
  update: (id, values) => api.put(`${BASE}/${id}`, values).then(data),
  remove: (id) => api.delete(`${BASE}/${id}`),
};
