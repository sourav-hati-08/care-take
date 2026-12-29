import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'

import { env } from './config/env.js'
import { connectDB } from './config/db.js'
import { ensureDatabaseIndexes } from './modules/models/index.js'
import { requireAllowedOrigin } from './middleware/auth.js'
import authRoutes from './routes/auth.routes.js'
import healthRoutes from './routes/health.routes.js'
import serviceRoutes from './routes/service.routes.js'
import slotRoutes from './routes/slot.routes.js'
import appointmentRoutes from './routes/appointment.routes.js'
import adminRoutes from './routes/admin.routes.js'
import aiRoutes from './routes/aiRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export const app = express()

// Security headers
app.use(helmet())

// Basic API rate limiting to protect against simple request floods
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200, // max requests per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many requests. Please try again later.',
    errors: [],
  },
})
app.use('/api', apiLimiter)

// Strict CORS allowlist using FRONTEND_URL (no wildcard in production)
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (e.g., curl, Postman, server health checks)
      if (!origin) return callback(null, true)

      if (env.allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  }),
)

// Parse JSON request bodies with a reasonable size limit
app.use(express.json({ limit: '100kb' }))

// Parse cookies sent by clients
app.use(cookieParser())

// Reject state-changing browser requests from unexpected origins (CSRF defense)
app.use(requireAllowedOrigin)

// Public & Auth API routes
app.use('/api', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api', serviceRoutes)
app.use('/api', slotRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/ai', aiRoutes)

// 404 not-found handler (must stay after all routes — Express 5 safe, no '*' wildcard)
app.use(notFoundHandler)

// Centralized error handler (must stay last)
app.use(errorHandler)

// Start HTTP server ONLY after MongoDB connects and required indexes exist.
// OPENAI_API_KEY is intentionally NOT required at startup.
async function startServer() {
  try {
    await connectDB()
    await ensureDatabaseIndexes()

    app.listen(env.port, () => {
      console.log(
        `Touch Care backend running in ${env.nodeEnv} mode on http://localhost:${env.port}`,
      )
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
