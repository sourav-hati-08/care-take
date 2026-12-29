import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'

import { User } from '../modules/models/index.js'
import { requireAuth } from '../middleware/auth.js'
import {
  clearAuthCookie,
  hashPassword,
  setAuthCookie,
  signAuthToken,
  toSafeUser,
  verifyPassword,
} from '../utils/auth.js'
import { loginSchema, registerSchema } from '../validators/auth.validator.js'
import { formatZodErrors } from '../validators/public.validator.js'

const router = Router()

// Stricter rate limiter specifically for auth endpoints (brute-force & spam defense)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // max 20 auth attempts per IP per 15 min
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.',
    errors: [],
  },
})

// POST /api/auth/register — always creates a "customer" account.
// Rejects unexpected privilege fields (like role or isAdmin) via Zod `.strict()`.
router.post('/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid registration details.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const { name, email, phone, password } = parsed.data

  const existingUser = await User.findOne({ email }).select('_id').lean()
  if (existingUser) {
    return res.status(409).json({
      message: 'An account with this email already exists.',
      errors: [],
    })
  }

  const passwordHash = await hashPassword(password)

  let user
  try {
    user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'customer', // hardcoded server-side — never read from request body
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: [],
      })
    }
    throw error
  }

  const token = signAuthToken(user)
  setAuthCookie(res, token)

  return res.status(201).json({
    message: 'Account created successfully.',
    user: toSafeUser(user),
  })
})

// POST /api/auth/login — verifies credentials and stores JWT in an HTTP-only cookie.
router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid login request.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const { email, password } = parsed.data

  // Explicitly select passwordHash (excluded from normal queries by schema default)
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user) {
    return res.status(401).json({
      message: 'Invalid email or password.',
      errors: [],
    })
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash)
  if (!passwordMatches) {
    return res.status(401).json({
      message: 'Invalid email or password.',
      errors: [],
    })
  }

  const token = signAuthToken(user)
  setAuthCookie(res, token)

  return res.status(200).json({
    message: 'Logged in successfully.',
    user: toSafeUser(user),
  })
})

// POST /api/auth/logout — clears the HTTP-only auth cookie.
router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  return res.status(200).json({
    message: 'Logged out successfully.',
  })
})

// GET /api/auth/me — verifies cookie JWT and returns current user from MongoDB.
router.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({
    user: req.user,
  })
})

export default router
