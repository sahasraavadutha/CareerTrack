import axios from 'axios';

const TOKEN_KEY = 'careertrack_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Generous because free hosting tiers can take a while to wake up.
  timeout: 60_000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

// Turns every failure into an Error with a readable message and optional field errors.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);

    const { response, config } = error;
    // A 401 from login means wrong password, not an expired session.
    if (response?.status === 401 && !config.url.startsWith('/auth/login')) onSessionExpired();

    const message = response?.data?.message ?? 'Cannot reach the server. Please try again.';
    const failure = new Error(message);
    failure.status = response?.status;
    failure.fields = response?.data?.fields ?? {};
    return Promise.reject(failure);
  },
);
