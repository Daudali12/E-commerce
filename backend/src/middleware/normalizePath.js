// Tolerate old deployed clients with a trailing slash in their API base URL.
// Rewrite internally so POST bodies are preserved; never redirect a payment POST.
export function normalizePath(req, _res, next) {
  const queryIndex = req.url.indexOf('?');
  const path = queryIndex < 0 ? req.url : req.url.slice(0, queryIndex);
  const query = queryIndex < 0 ? '' : req.url.slice(queryIndex);
  req.url = path.replace(/\/{2,}/g, '/') + query;
  next();
}
