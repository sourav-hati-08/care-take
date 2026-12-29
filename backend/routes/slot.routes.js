import { Router } from 'express'
import { Appointment, Slot } from '../modules/models/index.js'
import { getISTDayRangeUTC, SALON_TIMEZONE } from '../utils/time.js'
import {
  formatZodErrors,
  slotsDateQuerySchema,
} from '../validators/public.validator.js'

const router = Router()

// GET /api/slots?date=YYYY-MM-DD
// Returns active, future slots in the requested Asia/Kolkata day that are NOT
// reserved by any appointment with status "booked" or "completed".
router.get('/slots', async (req, res) => {
  const parsed = slotsDateQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid date query parameter.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const { date } = parsed.data
  const { start, end } = getISTDayRangeUTC(date)
  const now = new Date()

  // Only look at active, future slots inside that IST calendar day
  const lowerBound = start > now ? start : now

  const candidateSlots = await Slot.find({
    isActive: true,
    startAt: { $gte: lowerBound, $lte: end },
  })
    .select('startAt endAt isActive')
    .sort({ startAt: 1 })
    .lean()

  // Exclude the exact start boundary when using "now" so past/started slots never show
  const futureSlots = candidateSlots.filter((slot) => slot.startAt > now)

  if (futureSlots.length === 0) {
    return res.status(200).json({
      timezone: SALON_TIMEZONE,
      date,
      data: [],
    })
  }

  const slotIds = futureSlots.map((slot) => slot._id)

  // Any booked or completed appointment reserves its slot
  const reservedAppointments = await Appointment.find({
    slotId: { $in: slotIds },
    status: { $in: ['booked', 'completed'] },
  })
    .select('slotId')
    .lean()

  const reservedSlotIdSet = new Set(
    reservedAppointments.map((appointment) => String(appointment.slotId)),
  )

  const availableSlots = futureSlots.filter(
    (slot) => !reservedSlotIdSet.has(String(slot._id)),
  )

  return res.status(200).json({
    timezone: SALON_TIMEZONE,
    date,
    data: availableSlots,
  })
})

export default router
