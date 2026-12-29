import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const BCRYPT_SALT_ROUNDS = 12
const ONE_DAY_MS = 24 * 60 * 60 * 1000

// Fails cleanly (never falls back to a hardcoded secret) if JWT_SECRET is missing.
function requireJwtSecret() {
  if (!env.jwtSecret.trim()) {
    const error = new Error(
      'Authentication is not configured. Set JWT_SECRET in backend/.env.',
    )
    error.statusCode = 500
    throw error
  }
  return env.jwtSecret
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS)
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash)
}

// Minimal JWT payload: subject userId and role only (never email, phone, or passwordHash).
export function signAuthToken(user) {
  const secret = requireJwtSecret()
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    secret,
    {
      expiresIn: env.jwtExpiresIn,
      algorithm: 'HS256',
    },
  )
}

export function verifyAuthToken(token) {
  const secret = requireJwtSecret()
  return jwt.verify(token, secret, { algorithms: ['HS256'] })
}

// Cookie settings for HTTP-only JWT sessions:
// - In production (Vercel + Render cross-origin HTTPS): Secure + SameSite=None
// - In local development (localhost HTTP): non-Secure + SameSite=Lax
export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  }
}

export function setAuthCookie(res, token) {
  res.cookie(env.authCookieName, token, {
    ...getAuthCookieOptions(),
    maxAge: ONE_DAY_MS,
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(env.authCookieName, getAuthCookieOptions())
}

// Strips sensitive/internal fields before sending a user document in any API response.
export function toSafeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
