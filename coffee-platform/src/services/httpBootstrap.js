import axios from 'axios';
import { getAuthToken } from '../utils/session';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const apiOrigin = new URL(apiBase).origin;

const rewriteUrl = (url) => typeof url === 'string'
  ? url.replace(/^http:\/\/(localhost|127\.0\.0\.1):8080\/api/, apiBase).replace(/^http:\/\/(localhost|127\.0\.0\.1):8080/, apiOrigin)
  : url;

// Older screens use fetch/axios directly. Centralizing this compatibility layer keeps
// every authenticated request and API URL correct in local and deployed environments.
axios.interceptors.request.use((config) => {
  config.url = rewriteUrl(config.url);
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const nativeFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = input instanceof Request ? input.url : input;
  const rewritten = rewriteUrl(url);
  const token = getAuthToken();
  if (!token) return nativeFetch(rewritten, init);
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  headers.set('Authorization', `Bearer ${token}`);
  return nativeFetch(rewritten, { ...init, headers });
};
