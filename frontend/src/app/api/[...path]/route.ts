import type { NextRequest } from 'next/server';
import { proxyToBackend } from '../../../lib/backendProxy';

type Context = { params: Promise<{ path: string[] }> };
async function handler(req: NextRequest, context: Context) {
  const { path } = await context.params;
  return proxyToBackend(req, path, '/api');
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE, handler as OPTIONS };
