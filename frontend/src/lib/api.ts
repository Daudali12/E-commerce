const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const assetUrl = (url: string) => !url || /^(https?:|data:|blob:)/.test(url) || url.startsWith('/products/') ? url : `${API.replace(/\/api\/?$/, '')}${url}`;
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data as T;
}
