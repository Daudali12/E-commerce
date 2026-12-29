/** BACKEND_URL is an origin, but tolerate pasted trailing slashes or /api. */
export function backendOrigin(raw: string): string {
  const url = new URL(raw.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid BACKEND_URL');
  if (!['', '/', '/api'].includes(url.pathname.replace(/\/+$/, ''))) throw new Error('BACKEND_URL must be the Express server origin');
  return url.origin;
}

export function backendTarget(raw: string, prefix: string, segments: string[], search = ''): string {
  const url = new URL(backendOrigin(raw));
  url.pathname = '/' + [prefix.replace(/^\/+|\/+$/g, ''), ...segments.filter(Boolean).map(encodeURIComponent)].join('/');
  url.search = search;
  return url.toString();
}
