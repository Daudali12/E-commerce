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
export const API_BASE_URL = API;

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Always builds the direct backend URL, e.g. http://localhost:5000/api/payments/create-checkout-session */
export function apiUrl(path: string): string {
  return joinUrl(API, path);
}

export const assetUrl = (url: string) => !url || /^(https?:|data:|blob:)/.test(url) || url.startsWith('/products/') || url.startsWith('/uploads/')
  ? url
  : `${API.replace(/\/api\/?$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;

async function readResponse(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text().catch(() => '');
  if (!text) return {};
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const looksHtml = contentType.includes('text/html') || /^\s*(<!doctype|<html|<head|<body)/i.test(text) || /^\d{3}:\s*Internal Server Error/i.test(text);

  if (looksHtml) {
    // Never surface a raw Next.js/Express HTML error page in the UI.
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(text)?.[1];
    const cleanTitle = title?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const readable = text
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);
    return {
      message: cleanTitle || `Server returned an unexpected error page (${response.status}). Please check the backend logs and try again.`,
      raw: readable,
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
  const url = apiUrl(path); // direct to the Express backend, never a Next.js /api route
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (error) {
    const detail = networkDetail(error);
    console.error(`[api] Network error: ${method} ${url}`, detail, error);
    throw new Error(`Could not reach the store server at ${url}${detail ? ` (${detail})` : ''}. Make sure the backend is running on port 5000 and try again.`);
  }

  const data = await readResponse(response);
  if (!response.ok) {
    const message = (typeof data.message === 'string' && data.message)
      || (typeof data.error === 'string' && data.error)
      || `Request failed (${response.status})`;
    console.error(`[api] ${method} ${url} returned ${response.status}: ${message}`, data);
    throw new Error(message);
  }
  return data as T;
}
