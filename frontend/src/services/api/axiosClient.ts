import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'imaruna_token';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const axiosClient = axios.create({
  baseURL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const requestUrl = String(error?.config?.url ?? '');
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/change-password');
      if (!isAuthEndpoint) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
    return Promise.reject(error);
  },
);

export function extractErrorMessage(error: unknown, fallback = 'Terjadi kesalahan sistem.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Array<{ msg?: string }> }
      | undefined;
    if (data?.errors && data.errors.length > 0 && data.errors[0]?.msg) {
      return data.errors[0].msg;
    }
    if (data?.message) {
      return data.message;
    }
    if (error.message === 'Network Error') {
      return 'Tidak dapat terhubung ke server API IMARUNA. Pastikan backend aktif.';
    }
    return error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}

