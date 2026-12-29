import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { requireAuth, requireCustomer } from '../middleware/auth.js'
import { recommendServicesController } from '../controllers/aiController.js'

const router = Router()

// This fixed key gives the endpoint a process-wide ceiling in addition to
// express's existing API-wide per-IP limiter.
const overallAiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  keyGenerator: () => 'ai-recommendations-global',
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'AI recommendations are busy right now. Please try again shortly.',
    errors: [],
  },
})

const perCustomerAiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'You have reached the AI recommendation limit. Please try again later.',
    errors: [],
  },
})

router.post(
  '/recommend-services',
  requireAuth,
  requireCustomer,
  perCustomerAiLimiter,
  overallAiLimiter,
  recommendServicesController,
)

export default router
