export const DEFAULT_API_URL = 'http://localhost:5000/api';

export function normalizeApiBase(raw?: string): string {
  const value = (raw ?? '').trim();
  if (!value) return DEFAULT_API_URL;
  if (value.startsWith('/')) return value.replace(/\/+$/, '') || '/api';
  try {
    const url = new URL(value);
    url.pathname = url.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
    url.search = '';
    url.hash = '';
    if (!url.pathname.endsWith('/api')) url.pathname = `${url.pathname}/api`;
    return url.toString().replace(/\/+$/, '');
  } catch {
    return value.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  }
}

const API = normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);
const SAME_ORIGIN_API = '/api';

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

export const assetUrl = (url: string) => !url || /^(https?:|data:|blob:)/.test(url) || url.startsWith('/products/') || url.startsWith('/uploads/')
  ? url
  : `${API.replace(/\/api\/?$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;

async function readResponse(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text().catch(() => '');
  if (!text) return {};
  const contentType = response.headers.get('content-type') || '';
  const looksHtml = contentType.includes('text/html') || /^\s*(<!doctype|<html|<head|<body)/i.test(text) || /^\d{3}:\s*Internal Server Error/i.test(text);
  if (looksHtml) {
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(text)?.[1];
    const cleanTitle = title?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      message: cleanTitle || `Server returned an unexpected error page (${response.status}). Please check the backend logs and try again.`,
      raw: text.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300),
    };
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : { message: String(parsed) };
  } catch {
    return { message: text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300) };
  }
}

function networkDetail(error: unknown): string {
  const cause = (error as { cause?: { code?: string; message?: string } } | null)?.cause;
  if (cause?.code) return cause.code;
  if (cause?.message) return cause.message;
  return error instanceof Error ? error.message : 'Network error';
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const endpoints = [joinUrl(API, path)];
  // In the browser, fall back to the same-origin Next.js proxy if the direct
  // backend URL is blocked by the network/firewall/CORS.
  if (typeof window !== 'undefined' && API !== SAME_ORIGIN_API) endpoints.push(joinUrl(SAME_ORIGIN_API, path));

  let lastNetworkError: unknown;
  for (let index = 0; index < endpoints.length; index++) {
    const url = endpoints[index];
    let response: Response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch (error) {
      lastNetworkError = error;
      console.error(`[api] Network error: ${method} ${url}`, networkDetail(error));
      continue;
    }
    const data = await readResponse(response);
    if (!response.ok) {
      const message = (typeof data.message === 'string' && data.message)
        || (typeof data.error === 'string' && data.error)
        || `Request failed (${response.status})`;
      console.error(`[api] ${method} ${url} returned ${response.status}: ${message}`, data);
      throw new Error(message);
    }
    if (index > 0) console.info(`[api] ${method} ${path} succeeded via same-origin proxy.`);
    return data as T;
  }

  const detail = networkDetail(lastNetworkError);
  console.error(`[api] ${method} ${path} failed on every endpoint`, lastNetworkError);
  throw new Error(`Could not reach the store server at ${API}${detail ? ` (${detail})` : ''}. Make sure the backend is running on port 5000 and try again.`);
}
