import { Router } from 'express'
import mongoose from 'mongoose'

const router = Router()

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

// GET /api/health — lightweight check confirming the API server is running.
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Touch Care API is running',
    database: DB_STATES[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  })
})

export default router
