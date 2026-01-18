import axios, { AxiosHeaders } from 'axios';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

console.log('Frontend url');
console.log(import.meta.env.VITE_API_URL);

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      const headers = AxiosHeaders.from(config.headers ?? {});
      headers.set('Authorization', `Bearer ${token}`);
      config.headers = headers;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
