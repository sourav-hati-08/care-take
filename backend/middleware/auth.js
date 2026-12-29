import { env } from '../config/env.js'
import { User } from '../modules/models/index.js'
import { toSafeUser, verifyAuthToken } from '../utils/auth.js'
import { objectIdSchema } from '../validators/public.validator.js'

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

function extractOriginFromReferer(refererHeader) {
  try {
    return new URL(refererHeader).origin
  } catch {
    return ''
  }
}

// CSRF defense-in-depth for cookie-authenticated state-changing browser requests.
// If a browser sends an Origin or Referer header, it must exactly match FRONTEND_URL.
// Requests without either header (e.g., Postman, curl, server checks) are allowed.
export function requireAllowedOrigin(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next()
  }

  const originHeader = req.get('origin')
  const refererHeader = req.get('referer')
  const requestOrigin = originHeader
    ? originHeader.replace(/\/+$/, '')
    : refererHeader
      ? extractOriginFromReferer(refererHeader)
      : ''

  if (!requestOrigin) {
    return next()
  }

  if (!env.allowedOrigins.includes(requestOrigin)) {
    return res.status(403).json({
      message: 'Forbidden: request origin is not allowed.',
      errors: [],
    })
  }

  return next()
}

// Verifies the HTTP-only JWT cookie and loads the fresh user record from MongoDB.
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[env.authCookieName]
  if (!token) {
    return res.status(401).json({
      message: 'Authentication required. Please log in.',
      errors: [],
    })
  }

  let payload
  try {
    payload = verifyAuthToken(token)
  } catch (error) {
    // Bubble missing JWT_SECRET configuration errors cleanly instead of masking as 401
    if (error.statusCode === 500) {
      return next(error)
    }
    return res.status(401).json({
      message: 'Invalid or expired session. Please log in again.',
      errors: [],
    })
  }

  const parsedId = objectIdSchema.safeParse(payload?.sub)
  if (!parsedId.success) {
    return res.status(401).json({
      message: 'Invalid session. Please log in again.',
      errors: [],
    })
  }

  // Always re-read from MongoDB so deleted accounts or role updates apply immediately
  const user = await User.findById(parsedId.data).lean()
  if (!user) {
    return res.status(401).json({
      message: 'Session user no longer exists. Please log in again.',
      errors: [],
    })
  }

  req.user = toSafeUser(user)
  return next()
}

// Admin-only authorization guard (must be used after requireAuth).
export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required. Please log in.',
      errors: [],
    })
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Forbidden: admin access required.',
      errors: [],
    })
  }

  return next()
}

// Customer-only authorization guard (must be used after requireAuth).
export function requireCustomer(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required. Please log in.',
      errors: [],
    })
  }

  if (req.user.role !== 'customer') {
    return res.status(403).json({
      message: 'Forbidden: customer access required.',
      errors: [],
    })
  }

  return next()
}
