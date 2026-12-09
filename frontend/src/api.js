import axios from 'axios';

// REACT_APP_API_URL is the backend origin only (for example https://api.example.com).
// Local development leaves it empty and uses Create React App's /api proxy.
const configuredApiUrl = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
const api = axios.create({ baseURL: configuredApiUrl });

export const assetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${configuredApiUrl}${path.startsWith('/') ? path : `/${path}`}`;
};

export default api;
