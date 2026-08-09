import { env } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ message: `No route for ${req.method} ${req.originalUrl}` });
}

/**
 * Single error responder. Everything the client sees comes out of here, in one
 * shape — `{ message }` — which is exactly what lib/api.ts on the frontend
 * reads when a request fails.
 */
// eslint-disable-next-line no-unused-vars -- Express identifies this by arity.
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  // Mongoose validation — surface which field, not a wall of text.
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  }

  // Bad ObjectId in a path parameter.
  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}`;
  }

  // Multer rejects oversized or excessive files by throwing, not by calling
  // next(ApiError) — without this the admin sees a 500 for a file that is
  // simply too big.
  if (err.name === 'MulterError') {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      status = 413;
      message = 'That file is larger than 8MB. Compress it and try again.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files at once — 12 is the limit.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = `Unexpected upload field "${err.field}" — files must be sent as "files".`;
    }
  }

  // Unique index violation.
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `That ${field} is already in use`;
  }

  if (status >= 500) {
    console.error('[error]', err);
  }

  res.status(status).json({
    message,
    ...(env.isProd ? {} : { stack: err.stack }),
  });
}
