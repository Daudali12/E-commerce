import type { NextRequest } from 'next/server';
import { backendTarget } from './backendUrl';

// Same-origin proxy: the browser only talks to the Next.js server (port 3000),
// which forwards /api and /uploads to the Express backend (port 5000). This
// avoids browser CORS/firewall/host issues on localhost, 127.0.0.1 and LAN.
const BACKEND = (process.env.BACKEND_URL || (process.env.NODE_ENV !== 'production' ? 'http://localhost:5000' : '')).replace(/\/$/, '');
const DROP_HEADERS = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer',
  'transfer-encoding', 'upgrade', 'host', 'content-length', 'accept-encoding', 'content-encoding',
]);

export async function proxyToBackend(req: NextRequest, segments: string[], prefix: string): Promise<Response> {
  const pathLabel = `${prefix}/${segments.join('/')}`;
  try {
    if (!BACKEND) return Response.json({ message: 'Store backend is not configured. Set BACKEND_URL on the frontend hosting service.' }, { status: 503 });
    const target = backendTarget(BACKEND, prefix, segments, req.nextUrl.search);
    const headers = new Headers();
    req.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (DROP_HEADERS.has(lower) || lower === 'origin' || lower === 'referer') return;
      headers.set(key, value);
    });
    const originalHost = req.headers.get('host');
    if (originalHost) headers.set('x-forwarded-host', originalHost);
    headers.set('x-forwarded-proto', req.nextUrl.protocol.replace(':', ''));

    const init: RequestInit = { method: req.method, headers, redirect: 'manual', cache: 'no-store' };
    if (req.method !== 'GET' && req.method !== 'HEAD') init.body = await req.arrayBuffer();

    let response: Response;
    try {
      response = await fetch(target, init);
    } catch (error) {
      console.error(`[proxy] ${req.method} ${pathLabel} could not reach ${BACKEND}:`, error);
      return Response.json({ message: 'Store server is unavailable. Please make sure the backend is running and try again.' }, { status: 502 });
    }

    const responseHeaders = new Headers();
    response.headers.forEach((value, key) => {
      if (!DROP_HEADERS.has(key.toLowerCase())) responseHeaders.set(key, value);
    });
    return new Response(response.body, { status: response.status, headers: responseHeaders });
  } catch (error) {
    console.error(`[proxy] ${req.method} ${pathLabel} failed:`, error);
    return Response.json({ message: 'Store server request failed. Please check the backend logs and try again.' }, { status: 502 });
  }
}
