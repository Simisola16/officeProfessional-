const PROD_API_URL = 'https://microsoft-backend.onrender.com';
const runtimeEnvUrl =
  typeof window !== 'undefined' &&
  typeof window.__MS_PORTAL_VITE_API_URL__ === 'string'
    ? window.__MS_PORTAL_VITE_API_URL__
    : '';
const rawEnvUrl = (runtimeEnvUrl || import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '');
const isLocalHost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);
const isLocalEnvUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(rawEnvUrl);

const API_URL =
  rawEnvUrl && !(!isLocalHost && isLocalEnvUrl)
    ? rawEnvUrl
    : isLocalHost
      ? 'http://localhost:5000'
      : PROD_API_URL;

export default API_URL;
