function defaultApiUrl() {
  // Browser requests stay on the same origin and Next.js proxies /api to the
  // backend, so checkout works from localhost, 127.0.0.1, LAN or any tunnel.
  if (typeof window !== 'undefined') return '/api';
  return 'http://localhost:5000/api';
}
const API = process.env.NEXT_PUBLIC_API_URL || defaultApiUrl();
export const assetUrl = (url: string) => !url || /^(https?:|data:|blob:)/.test(url) || url.startsWith('/products/') ? url : `${API.replace(/\/api\/?$/, '')}${url}`;
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, { ...options, headers });
  } catch {
    throw new Error('Could not reach the store server. Please make sure the backend is running and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data as T;
}
