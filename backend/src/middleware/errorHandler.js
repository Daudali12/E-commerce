import multer from 'multer';
export function notFound(req, res) { res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }); }
export function errorHandler(err, _req, res, _next) {
  const stripeErrors = {
    StripeAuthenticationError: [503, 'Card payments are unavailable: the Stripe API key is invalid. Please contact the store or choose Cash on Delivery.'],
    StripePermissionError: [503, 'Card payments are unavailable: the Stripe key lacks permission. Please choose Cash on Delivery.'],
    StripeConnectionError: [502, 'Could not connect to Stripe. Please try again shortly or choose Cash on Delivery.'],
    StripeAPIError: [502, 'Stripe is temporarily unavailable. Please try again shortly.'],
    StripeRateLimitError: [429, 'Too many payment requests. Please wait a moment and try again.'],
    StripeInvalidRequestError: [400, 'Stripe could not create checkout. Please contact the store to check its payment configuration.'],
  };
  if (stripeErrors[err.type]) {
    const [status, message] = stripeErrors[err.type];
    console.error('Stripe request failed', { type: err.type, code: err.code, param: err.param, requestId: err.requestId });
    return res.status(status).json({ message });
  }
  if (err instanceof multer.MulterError) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Image must be no larger than 5 MB' : err.message });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed', errors: Object.values(err.errors).map(e => e.message) });
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate value', fields: Object.keys(err.keyPattern || {}) });
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err.expose ? err.message : err);
  res.status(status).json({ message: status >= 500 && !err.expose ? 'Internal server error' : err.message });
}
