import { Router } from 'express'
import { Appointment, Service, Slot } from '../modules/models/index.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import {
  getISTDayRangeUTC,
  getTodayIST,
  parseISTDateTimeToUTC,
  SALON_TIMEZONE,
  SLOT_DURATION_MINUTES,
} from '../utils/time.js'
import {
  adminAppointmentsQuerySchema,
  adminServicesQuerySchema,
  adminSlotsQuerySchema,
  createServiceSchema,
  createSlotsSchema,
  idParamsSchema,
  timeToMinutes,
  updateAppointmentStatusSchema,
  updateServiceSchema,
  updateSlotStatusSchema,
} from '../validators/admin.validator.js'
import { formatZodErrors } from '../validators/public.validator.js'

const router = Router()
const SLOT_DURATION_MS = SLOT_DURATION_MINUTES * 60 * 1000

// Every admin route requires BOTH valid authentication AND role === "admin".
router.use(requireAuth, requireAdmin)

function formatAdminAppointment(doc) {
  const customer =
    doc.customerId && typeof doc.customerId === 'object' ? doc.customerId : null
  const slot = doc.slotId && typeof doc.slotId === 'object' ? doc.slotId : null

  return {
    id: String(doc._id),
    customer: customer
      ? {
          id: String(customer._id),
          name: customer.name,
          email: customer.email,
          phone: customer.phone || '',
        }
      : null,
    serviceId: String(doc.serviceId),
    slotId: String(slot ? slot._id : doc.slotId),
    // Always preserve original snapshot values from Appointment
    serviceName: doc.serviceName,
    price: doc.price,
    durationMinutes: SLOT_DURATION_MINUTES,
    startAt: slot ? slot.startAt : null,
    endAt: slot ? slot.endAt : null,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

// ---------------- DASHBOARD ----------------

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  const todayIST = getTodayIST()
  const { start, end } = getISTDayRangeUTC(todayIST)

  const todaySlots = await Slot.find({
    startAt: { $gte: start, $lte: end },
  })
    .select('_id')
    .lean()
  const todaySlotIds = todaySlots.map((slot) => slot._id)

  const [
    totalAppointments,
    todaysAppointments,
    bookedAppointments,
    completedAppointments,
    cancelledAppointments,
    activeServices,
    inactiveServices,
    revenueAgg,
  ] = await Promise.all([
    Appointment.countDocuments(),
    todaySlotIds.length > 0
      ? Appointment.countDocuments({ slotId: { $in: todaySlotIds } })
      : 0,
    Appointment.countDocuments({ status: 'booked' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'cancelled' }),
    Service.countDocuments({ isActive: true }),
    Service.countDocuments({ isActive: false }),
    Appointment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]),
  ])

  const completedRevenue = revenueAgg[0]?.total || 0

  return res.status(200).json({
    timezone: SALON_TIMEZONE,
    todayDate: todayIST,
    data: {
      totalAppointments,
      todaysAppointments,
      bookedAppointments,
      completedAppointments,
      cancelledAppointments,
      activeServices,
      inactiveServices,
      completedRevenue,
    },
  })
})

// ---------------- SERVICES ----------------

// GET /api/admin/services — lists all services (active and inactive).
router.get('/services', async (req, res) => {
  const parsed = adminServicesQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid query parameter.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const filter = {}
  if (parsed.data.status === 'active') filter.isActive = true
  if (parsed.data.status === 'inactive') filter.isActive = false

  const services = await Service.find(filter)
    .sort({ isActive: -1, price: 1, name: 1 })
    .lean()

  return res.status(200).json({ data: services })
})

// POST /api/admin/services — creates a service with fixed 30-minute duration.
router.post('/services', async (req, res) => {
  const parsed = createServiceSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid service details.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const { name, description, price, imageUrl, isActive } = parsed.data

  try {
    const service = await Service.create({
      name,
      description,
      price,
      durationMinutes: SLOT_DURATION_MINUTES, // always fixed at 30 min
      imageUrl,
      isActive,
    })

    return res.status(201).json({
      message: 'Service created successfully.',
      data: service,
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'A service with this name already exists.',
        errors: [],
      })
    }
    throw error
  }
})

// PATCH /api/admin/services/:id — edit or activate/deactivate without affecting past appointment snapshots.
router.patch('/services/:id', async (req, res) => {
  const parsedParams = idParamsSchema.safeParse(req.params)
  if (!parsedParams.success) {
    return res.status(400).json({
      message: 'Invalid service ID.',
      errors: formatZodErrors(parsedParams.error),
    })
  }

  const parsedBody = updateServiceSchema.safeParse(req.body)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: 'Invalid service update payload.',
      errors: formatZodErrors(parsedBody.error),
    })
  }

  try {
    const updated = await Service.findByIdAndUpdate(
      parsedParams.data.id,
      { $set: parsedBody.data },
      { returnDocument: 'after', runValidators: true },
    ).lean()

    if (!updated) {
      return res.status(404).json({
        message: 'Service not found.',
        errors: [],
      })
    }

    return res.status(200).json({
      message: 'Service updated successfully.',
      data: updated,
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'Another service with this name already exists.',
        errors: [],
      })
    }
    throw error
  }
})

// ---------------- APPOINTMENTS ----------------

// GET /api/admin/appointments — filterable by IST date and status.
// Returns only customer info required for appointment management (name, email, phone).
router.get('/appointments', async (req, res) => {
  const parsed = adminAppointmentsQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid query parameters.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const filter = {}
  if (parsed.data.status) {
    filter.status = parsed.data.status
  }

  if (parsed.data.date) {
    const { start, end } = getISTDayRangeUTC(parsed.data.date)
    const matchingSlots = await Slot.find({
      startAt: { $gte: start, $lte: end },
    })
      .select('_id')
      .lean()
    const slotIds = matchingSlots.map((slot) => slot._id)

    if (slotIds.length === 0) {
      return res.status(200).json({
        timezone: SALON_TIMEZONE,
        data: [],
      })
    }

    filter.slotId = { $in: slotIds }
  }

  const appointments = await Appointment.find(filter)
    .populate('customerId', 'name email phone')
    .populate('slotId', 'startAt endAt isActive')
    .sort({ createdAt: -1 })
    .lean()

  return res.status(200).json({
    timezone: SALON_TIMEZONE,
    data: appointments.map(formatAdminAppointment),
  })
})

// PATCH /api/admin/appointments/:id/status
// Allowed transitions ONLY:
// - booked -> completed (ONLY after the scheduled appointment endAt has passed)
// - booked -> cancelled (frees the slot automatically via partial unique index)
// Completed and cancelled are terminal states.
router.patch('/appointments/:id/status', async (req, res) => {
  const parsedParams = idParamsSchema.safeParse(req.params)
  if (!parsedParams.success) {
    return res.status(400).json({
      message: 'Invalid appointment ID.',
      errors: formatZodErrors(parsedParams.error),
    })
  }

  const parsedBody = updateAppointmentStatusSchema.safeParse(req.body)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: 'Invalid status update payload.',
      errors: formatZodErrors(parsedBody.error),
    })
  }

  const targetStatus = parsedBody.data.status

  const appointment = await Appointment.findById(parsedParams.data.id)
    .populate('slotId', 'startAt endAt isActive')
    .lean()

  if (!appointment) {
    return res.status(404).json({
      message: 'Appointment not found.',
      errors: [],
    })
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      message: `Cannot change status from "${appointment.status}". Completed and cancelled appointments are final.`,
      errors: [],
    })
  }

  if (targetStatus === 'completed') {
    if (!appointment.slotId || appointment.slotId.endAt > new Date()) {
      return res.status(400).json({
        message: 'Appointments can only be marked completed after the scheduled slot has ended.',
        errors: [],
      })
    }
  }

  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment._id, status: 'booked' },
    { $set: { status: targetStatus } },
    { returnDocument: 'after' },
  )
    .populate('customerId', 'name email phone')
    .populate('slotId', 'startAt endAt isActive')
    .lean()

  if (!updated) {
    return res.status(409).json({
      message: 'Appointment status changed concurrently. Please refresh and try again.',
      errors: [],
    })
  }

  return res.status(200).json({
    message: `Appointment marked as ${targetStatus}.`,
    data: formatAdminAppointment(updated),
  })
})

// ---------------- SLOTS / AVAILABILITY ----------------

// GET /api/admin/slots?date=YYYY-MM-DD — lists slots with live booking status derived from Appointment.
router.get('/slots', async (req, res) => {
  const parsed = adminSlotsQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid query parameter.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const filter = {}
  if (parsed.data.date) {
    const { start, end } = getISTDayRangeUTC(parsed.data.date)
    filter.startAt = { $gte: start, $lte: end }
  }

  const slots = await Slot.find(filter).sort({ startAt: 1 }).lean()
  if (slots.length === 0) {
    return res.status(200).json({
      timezone: SALON_TIMEZONE,
      data: [],
    })
  }

  const slotIds = slots.map((slot) => slot._id)
  const activeAppointments = await Appointment.find({
    slotId: { $in: slotIds },
    status: { $in: ['booked', 'completed'] },
  })
    .select('slotId status serviceName')
    .lean()

  const appointmentBySlotId = new Map(
    activeAppointments.map((appt) => [String(appt.slotId), appt]),
  )

  const now = new Date()
  const enrichedSlots = slots.map((slot) => {
    const activeAppt = appointmentBySlotId.get(String(slot._id)) || null
    let availabilityStatus = 'available'

    if (activeAppt) {
      availabilityStatus = activeAppt.status // "booked" or "completed"
    } else if (!slot.isActive) {
      availabilityStatus = 'disabled'
    } else if (slot.startAt <= now) {
      availabilityStatus = 'past'
    }

    return {
      id: String(slot._id),
      startAt: slot.startAt,
      endAt: slot.endAt,
      durationMinutes: SLOT_DURATION_MINUTES,
      isActive: slot.isActive,
      availabilityStatus,
      appointmentId: activeAppt ? String(activeAppt._id) : null,
      appointmentServiceName: activeAppt ? activeAppt.serviceName : null,
    }
  })

  return res.status(200).json({
    timezone: SALON_TIMEZONE,
    data: enrichedSlots,
  })
})

// POST /api/admin/slots
// Supports creating EITHER a single 30-min slot { date, time } OR a range { date, startTime, endTime }.
// Enforces half-hour boundaries in Asia/Kolkata, fixed 30-min duration, and prevents overlaps/duplicates.
router.post('/slots', async (req, res) => {
  const parsed = createSlotsSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid slot payload.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const now = new Date()

  // Single slot mode
  if ('time' in parsed.data) {
    const { date, time } = parsed.data
    const [hour, minute] = time.split(':').map(Number)
    const startAt = parseISTDateTimeToUTC(date, hour, minute)
    const endAt = new Date(startAt.getTime() + SLOT_DURATION_MS)

    if (startAt <= now) {
      return res.status(400).json({
        message: 'Cannot create a slot in the past.',
        errors: [],
      })
    }

    // Explicit overlap check (handles both exact duplicates and any overlapping interval)
    const overlapping = await Slot.findOne({
      startAt: { $lt: endAt },
      endAt: { $gt: startAt },
    })
      .select('_id startAt endAt')
      .lean()

    if (overlapping) {
      return res.status(409).json({
        message: 'A slot already exists or overlaps with this 30-minute window.',
        errors: [],
      })
    }

    try {
      const slot = await Slot.create({ startAt, endAt, isActive: true })
      return res.status(201).json({
        message: 'Slot created successfully.',
        data: {
          id: String(slot._id),
          startAt: slot.startAt,
          endAt: slot.endAt,
          durationMinutes: SLOT_DURATION_MINUTES,
          isActive: slot.isActive,
        },
      })
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({
          message: 'A slot already exists at this start time.',
          errors: [],
        })
      }
      throw error
    }
  }

  // Range mode: generate aligned 30-min IST slots and skip existing/overlapping ones
  const { date, startTime, endTime } = parsed.data
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)

  const candidates = []
  for (
    let totalMinutes = startMinutes;
    totalMinutes + SLOT_DURATION_MINUTES <= endMinutes;
    totalMinutes += SLOT_DURATION_MINUTES
  ) {
    const hour = Math.floor(totalMinutes / 60)
    const minute = totalMinutes % 60
    const startAt = parseISTDateTimeToUTC(date, hour, minute)
    const endAt = new Date(startAt.getTime() + SLOT_DURATION_MS)
    if (startAt > now) {
      candidates.push({ startAt, endAt })
    }
  }

  if (candidates.length === 0) {
    return res.status(400).json({
      message: 'No future 30-minute slots fall inside the specified time range.',
      errors: [],
    })
  }

  const rangeStart = candidates[0].startAt
  const rangeEnd = candidates[candidates.length - 1].endAt
  const existingSlots = await Slot.find({
    startAt: { $lt: rangeEnd },
    endAt: { $gt: rangeStart },
  })
    .select('startAt endAt')
    .lean()

  const nonOverlapping = candidates.filter(
    (candidate) =>
      !existingSlots.some(
        (existing) =>
          existing.startAt < candidate.endAt &&
          existing.endAt > candidate.startAt,
      ),
  )

  let createdCount = 0
  if (nonOverlapping.length > 0) {
    const ops = nonOverlapping.map((slot) => ({
      updateOne: {
        filter: { startAt: slot.startAt },
        update: {
          $setOnInsert: {
            startAt: slot.startAt,
            endAt: slot.endAt,
            isActive: true,
          },
        },
        upsert: true,
      },
    }))
    const bulkResult = await Slot.bulkWrite(ops, { ordered: false })
    createdCount = bulkResult.upsertedCount || 0
  }

  const skippedCount = candidates.length - createdCount

  return res.status(201).json({
    message: `Created ${createdCount} slot(s); skipped ${skippedCount} existing or overlapping slot(s).`,
    timezone: SALON_TIMEZONE,
    data: {
      date,
      createdCount,
      skippedCount,
    },
  })
})

// PATCH /api/admin/slots/:id — enable or disable a slot.
// Coordinates with concurrent bookings so an actively booked slot cannot be left disabled.
router.patch('/slots/:id', async (req, res) => {
  const parsedParams = idParamsSchema.safeParse(req.params)
  if (!parsedParams.success) {
    return res.status(400).json({
      message: 'Invalid slot ID.',
      errors: formatZodErrors(parsedParams.error),
    })
  }

  const parsedBody = updateSlotStatusSchema.safeParse(req.body)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: 'Invalid slot update payload.',
      errors: formatZodErrors(parsedBody.error),
    })
  }

  const slotId = parsedParams.data.id
  const { isActive } = parsedBody.data

  const existingSlot = await Slot.findById(slotId).lean()
  if (!existingSlot) {
    return res.status(404).json({
      message: 'Slot not found.',
      errors: [],
    })
  }

  // Never allow deactivating a slot with an active booking
  if (!isActive) {
    const activeBooking = await Appointment.findOne({
      slotId,
      status: 'booked',
    })
      .select('_id')
      .lean()

    if (activeBooking) {
      return res.status(409).json({
        message: 'Cannot deactivate a slot with an active booking. Cancel or resolve the appointment first.',
        errors: [],
      })
    }
  }

  const updated = await Slot.findByIdAndUpdate(
    slotId,
    { $set: { isActive } },
    { returnDocument: 'after' },
  ).lean()

  // Concurrency guard: if a customer booked this exact slot between the check and update,
  // revert isActive back to true immediately so availability stays consistent.
  if (!isActive) {
    const concurrentBooking = await Appointment.findOne({
      slotId,
      status: 'booked',
    })
      .select('_id')
      .lean()

    if (concurrentBooking) {
      await Slot.findByIdAndUpdate(slotId, { $set: { isActive: true } })
      return res.status(409).json({
        message: 'A customer booked this slot concurrently. Resolve the booking before deactivating the slot.',
        errors: [],
      })
    }
  }

  return res.status(200).json({
    message: `Slot ${isActive ? 'enabled' : 'disabled'} successfully.`,
    data: {
      id: String(updated._id),
      startAt: updated.startAt,
      endAt: updated.endAt,
      durationMinutes: SLOT_DURATION_MINUTES,
      isActive: updated.isActive,
    },
  })
})

export default router
