import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) {
      error.message = message.join('. ');
    } else if (typeof message === 'string') {
      error.message = message;
    }
    return Promise.reject(error);
  },
);
