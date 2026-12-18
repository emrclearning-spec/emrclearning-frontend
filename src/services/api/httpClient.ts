import axios from 'axios';

/**
 * Phase 2 .NET Web API Axios Client.
 * In Phase 1, mock services handle persistence via localStorage.
 * In Phase 2, switch service exports in src/services/index.ts to use this client.
 */
export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.learnhub.local/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const raw = localStorage.getItem('learnhub_auth_user_v4');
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
