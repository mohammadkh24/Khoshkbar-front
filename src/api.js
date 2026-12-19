import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(config => { const token = localStorage.getItem('daneh_admin_token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });

// Resolve uploaded image paths against the API host, including legacy localhost URLs.
export const imageUrl = value => {
  if (!value || typeof value !== 'string') return '';
  const image = value.trim();
  if (!image) return '';
  if (/^(data:|blob:)/i.test(image)) return image;
  try {
    const apiUrl = new URL(api.defaults.baseURL, window.location.origin);
    const apiOrigin = apiUrl.origin;
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(image)) {
      return `${apiOrigin}${new URL(image).pathname}`;
    }
    if (image.startsWith('//')) return `${window.location.protocol}${image}`;
    if (image.startsWith('/')) return `${apiOrigin}${image}`;
    return new URL(image, `${apiOrigin}/`).toString();
  } catch {
    return image;
  }
};

export default api;
export const money = value => `${Number(value || 0).toLocaleString('fa-IR')} تومان`;
