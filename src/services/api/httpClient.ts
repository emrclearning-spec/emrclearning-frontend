import axios from 'axios';

const AZURE_BACKEND_API_URL =
  'https://emrclearning-backend-abbgg3effjbxhzcg.southindia-01.azurewebsites.net/api/v1';

function resolveApiBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname.includes('azurewebsites.net')) {
    return AZURE_BACKEND_API_URL;
  }
  return 'http://localhost:5000/api/v1';
}

/**
 * .NET Web API Axios Client configured for both local development
 * and Azure App Service deployment (with automatic JWT refresh & mock fallback).
 */
export const httpClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('emrc_access_token_v1');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const raw = localStorage.getItem('learnhub_auth_user_v5');
  if (raw) {
    try {
      const user = JSON.parse(raw) as { id?: string; role?: string };
      if (user?.id) {
        config.headers['X-Demo-User-Id'] = user.id;
      }
    } catch {
      // ignore invalid session
    }
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config as
      | (typeof error.config & { _retry?: boolean })
      | undefined;

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/auth/login') &&
      !original.url?.includes('/auth/refresh')
    ) {
      const refreshToken = localStorage.getItem('emrc_refresh_token_v1');
      if (refreshToken) {
        original._retry = true;
        refreshPromise ??= axios
          .post<{ accessToken: string; refreshToken: string }>(
            `${resolveApiBaseUrl()}/auth/refresh`,
            { refreshToken },
            { withCredentials: true }
          )
          .then((res) => {
            localStorage.setItem('emrc_access_token_v1', res.data.accessToken);
            localStorage.setItem('emrc_refresh_token_v1', res.data.refreshToken);
            return res.data.accessToken;
          })
          .catch(() => {
            localStorage.removeItem('emrc_access_token_v1');
            localStorage.removeItem('emrc_refresh_token_v1');
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });

        const nextToken = await refreshPromise;
        if (nextToken) {
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${nextToken}`;
          return httpClient(original);
        }
      }
    }

    return Promise.reject(error);
  }
);
