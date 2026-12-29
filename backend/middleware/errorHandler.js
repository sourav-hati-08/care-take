import { env } from '../config/env.js'

// Handles requests that do not match any defined route.
export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    errors: [],
  })
}

// Centralized error handler returning the project's consistent JSON shape.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Invalid JSON body sent by the client
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON payload in request body.',
      errors: [],
    })
  }

  // Request body exceeded the configured JSON size limit
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      message: 'Request body is too large.',
      errors: [],
    })
  }

  // Blocked by strict CORS origin allowlist
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({
      message: 'Origin is not allowed by CORS policy.',
      errors: [],
    })
  }

  const statusCode = err?.statusCode || 500
  const message =
    statusCode >= 500 && env.isProduction
      ? 'Internal server error'
      : err?.message || 'Internal server error'

  if (!env.isProduction) {
    console.error(`[Error ${statusCode}]`, err?.message || err)
  }

  return res.status(statusCode).json({
    message,
    errors: Array.isArray(err?.errors) ? err.errors : [],
  })
}
