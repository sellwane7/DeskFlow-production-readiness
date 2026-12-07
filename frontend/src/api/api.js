import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 60000, // free hosting can take ~50s to wake up
});

// If the server is waking up (connection failed, 502 or 503), the request was not
// processed, so it is safe to retry a couple of times before showing an error.
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 4000;
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const config = err.config;
    const status = err.response?.status;
    const retryable = (!err.response && err.code === 'ERR_NETWORK') || status === 502 || status === 503;
    if (!config || !retryable) return Promise.reject(err);
    config.__retryCount = (config.__retryCount || 0) + 1;
    if (config.__retryCount > MAX_RETRIES) return Promise.reject(err);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return api(config);
  }
);

// Attach the JWT (if present) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('deskflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (email, password) => api.post('/auth/login', { email, password });

export const createTicket = (ticket) => api.post('/tickets', ticket);

export const getTickets = () => api.get('/tickets');

export const updateTicketStatus = (id, status) => api.put(`/tickets/${id}`, { status });

export default api;
