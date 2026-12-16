import { api } from './api.js';

const data = (response) => response.data;

export const authService = {
  register: (values) => api.post('/auth/register', values).then(data),
  login: (values) => api.post('/auth/login', values).then(data),
  me: (signal) => api.get('/auth/me', { signal }).then(data),
};
