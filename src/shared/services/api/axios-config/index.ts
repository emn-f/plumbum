import axios from 'axios';
import { API_BASE_URL } from '../../../../http-common';
import { errorInterceptor, responseInterceptor } from './interceptors';

const Api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

Api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('plumbum_session');
  if (raw) {
    try {
      const session = JSON.parse(raw);
      if (session?.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch {
      // ignore invalid session json
    }
  }
  return config;
});

Api.interceptors.response.use(
  (response) => responseInterceptor(response),
  (error) => errorInterceptor(error)
);

export { Api };
