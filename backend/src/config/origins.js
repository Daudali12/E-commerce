const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const LAN_ORIGIN = /^https?:\/\/(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i;

export function allowedOrigins() {
  const origins = new Set();
  for (const value of [process.env.CLIENT_URL || 'http://localhost:3000', ...(process.env.CLIENT_URLS || '').split(',')]) {
    try { if (value.trim()) origins.add(new URL(value.trim()).origin); } catch { /* ignore malformed entries */ }
  }
  return origins;
}

export function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (allowedOrigins().has(origin)) return true;
  return process.env.NODE_ENV !== 'production' && (LOCAL_ORIGIN.test(origin) || LAN_ORIGIN.test(origin));
}
