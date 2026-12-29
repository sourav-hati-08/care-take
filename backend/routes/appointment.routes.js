import { Router } from 'express'
import { Appointment, Service, Slot } from '../modules/models/index.js'
import { requireAuth, requireCustomer } from '../middleware/auth.js'
import { SLOT_DURATION_MINUTES } from '../utils/time.js'
import {
  appointmentIdParamsSchema,
  cancelAppointmentBodySchema,
  createAppointmentSchema,
  myAppointmentsQuerySchema,
} from '../validators/appointment.validator.js'
import { formatZodErrors } from '../validators/public.validator.js'

const router = Router()
const SLOT_DURATION_MS = SLOT_DURATION_MINUTES * 60 * 1000

// Formats an Appointment document (with optional populated slot) consistently for API responses.
function formatAppointment(doc) {
  const slotDoc =
    doc.slotId && typeof doc.slotId === 'object' && doc.slotId.startAt
      ? doc.slotId
      : null

  return {
    id: String(doc._id),
    customerId: String(doc.customerId),
    serviceId: String(
      doc.serviceId && doc.serviceId._id ? doc.serviceId._id : doc.serviceId,
    ),
    slotId: String(slotDoc ? slotDoc._id : doc.slotId),
    serviceName: doc.serviceName,
    price: doc.price,
    durationMinutes: SLOT_DURATION_MINUTES,
    startAt: slotDoc ? slotDoc.startAt : null,
    endAt: slotDoc ? slotDoc.endAt : null,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

// Allowed customer status transitions: only booked -> cancelled.
const ALLOWED_CANCEL_FROM = 'booked'

// All appointment endpoints below require an authenticated customer account.
router.use(requireAuth, requireCustomer)

// POST /api/appointments
// Accepts ONLY { serviceId, slotId }. Derives customerId from req.user and
// serviceName/price strictly from MongoDB. Partial unique index prevents double bookings.
router.post('/', async (req, res) => {
  const parsed = createAppointmentSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid appointment booking payload.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const { serviceId, slotId } = parsed.data
  const now = new Date()

  // 1. Validate selected service exists and is active
  const service = await Service.findById(serviceId)
    .select('name price isActive durationMinutes')
    .lean()

  if (!service) {
    return res.status(404).json({
      message: 'Selected service not found.',
      errors: [],
    })
  }

  if (!service.isActive) {
    return res.status(400).json({
      message: 'Selected service is currently unavailable for booking.',
      errors: [],
    })
  }

  // 2. Validate selected slot exists, is active, is in the future, and has fixed 30-min duration
  const slot = await Slot.findById(slotId)
    .select('startAt endAt isActive')
    .lean()

  if (!slot) {
    return res.status(404).json({
      message: 'Selected time slot not found.',
      errors: [],
    })
  }

  if (!slot.isActive) {
    return res.status(409).json({
      message: 'Selected time slot is no longer available.',
      errors: [],
    })
  }

  if (slot.startAt <= now) {
    return res.status(400).json({
      message: 'Cannot book a past or already-started time slot.',
      errors: [],
    })
  }

  if (slot.endAt.getTime() - slot.startAt.getTime() !== SLOT_DURATION_MS) {
    return res.status(400).json({
      message: `Invalid slot duration. Every slot must be exactly ${SLOT_DURATION_MINUTES} minutes.`,
      errors: [],
    })
  }

  // 3. Create appointment relying on MongoDB's partial unique index on slotId
  //    (covers status in ["booked", "completed"]) for true concurrency safety.
  let createdAppointment
  try {
    createdAppointment = await Appointment.create({
      customerId: req.user.id,
      serviceId: service._id,
      slotId: slot._id,
      serviceName: service.name, // snapshot copied from DB
      price: service.price, // snapshot copied from DB
      status: 'booked',
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'This time slot is already booked. Please choose another slot.',
        errors: [],
      })
    }
    throw error
  }

  // 4. Consistency guard: re-verify the slot was not deactivated concurrently while inserting
  const stillActiveSlot = await Slot.findOne({
    _id: slot._id,
    isActive: true,
  })
    .select('_id')
    .lean()

  if (!stillActiveSlot) {
    await Appointment.deleteOne({ _id: createdAppointment._id })
    return res.status(409).json({
      message: 'Selected time slot was just disabled. Please choose another slot.',
      errors: [],
    })
  }

  return res.status(201).json({
    message: 'Appointment booked successfully.',
    data: formatAppointment({
      ...createdAppointment.toObject(),
      slotId: slot,
    }),
  })
})

// GET /api/appointments/my — lists only the logged-in customer's appointments.
router.get('/my', async (req, res) => {
  const parsedQuery = myAppointmentsQuerySchema.safeParse(req.query)
  if (!parsedQuery.success) {
    return res.status(400).json({
      message: 'Invalid query parameter.',
      errors: formatZodErrors(parsedQuery.error),
    })
  }

  const filter = { customerId: req.user.id }
  if (parsedQuery.data.status) {
    filter.status = parsedQuery.data.status
  }

  const appointments = await Appointment.find(filter)
    .populate('slotId', 'startAt endAt isActive')
    .sort({ createdAt: -1 })
    .lean()

  return res.status(200).json({
    data: appointments.map(formatAppointment),
  })
})

// GET /api/appointments/:id — returns a single appointment owned by the logged-in customer.
// Returns 404 for both missing IDs and appointments belonging to another user.
router.get('/:id', async (req, res) => {
  const parsedParams = appointmentIdParamsSchema.safeParse(req.params)
  if (!parsedParams.success) {
    return res.status(400).json({
      message: 'Invalid appointment ID.',
      errors: formatZodErrors(parsedParams.error),
    })
  }

  const appointment = await Appointment.findOne({
    _id: parsedParams.data.id,
    customerId: req.user.id,
  })
    .populate('slotId', 'startAt endAt isActive')
    .lean()

  if (!appointment) {
    return res.status(404).json({
      message: 'Appointment not found.',
      errors: [],
    })
  }

  return res.status(200).json({
    data: formatAppointment(appointment),
  })
})

// PATCH /api/appointments/:id/cancel — cancels only the logged-in customer's future "booked" appointment.
// Setting status to "cancelled" excludes it from the partial unique index and releases the slot automatically.
router.patch('/:id/cancel', async (req, res) => {
  const parsedParams = appointmentIdParamsSchema.safeParse(req.params)
  if (!parsedParams.success) {
    return res.status(400).json({
      message: 'Invalid appointment ID.',
      errors: formatZodErrors(parsedParams.error),
    })
  }

  // Reject unexpected body fields (e.g., attempting to pass { status: "completed" })
  const bodyToValidate =
    req.body && Object.keys(req.body).length > 0 ? req.body : undefined
  const parsedBody = cancelAppointmentBodySchema.safeParse(bodyToValidate)
  if (!parsedBody.success) {
    return res.status(400).json({
      message: 'Cancellation endpoint does not accept status or extra fields.',
      errors: formatZodErrors(parsedBody.error),
    })
  }

  const appointment = await Appointment.findOne({
    _id: parsedParams.data.id,
    customerId: req.user.id,
  })
    .populate('slotId', 'startAt endAt isActive')
    .lean()

  if (!appointment) {
    return res.status(404).json({
      message: 'Appointment not found.',
      errors: [],
    })
  }

  if (appointment.status === 'completed') {
    return res.status(400).json({
      message: 'Completed appointments cannot be cancelled.',
      errors: [],
    })
  }

  if (appointment.status === 'cancelled') {
    return res.status(400).json({
      message: 'This appointment is already cancelled.',
      errors: [],
    })
  }

  if (appointment.status !== ALLOWED_CANCEL_FROM) {
    return res.status(400).json({
      message: 'Invalid appointment status transition.',
      errors: [],
    })
  }

  if (!appointment.slotId || appointment.slotId.startAt <= new Date()) {
    return res.status(400).json({
      message: 'Only future booked appointments can be cancelled.',
      errors: [],
    })
  }

  // Atomic conditional update prevents race conditions if status changed concurrently
  const updated = await Appointment.findOneAndUpdate(
    {
      _id: appointment._id,
      customerId: req.user.id,
      status: ALLOWED_CANCEL_FROM,
    },
    { $set: { status: 'cancelled' } },
    { returnDocument: 'after' },
  )
    .populate('slotId', 'startAt endAt isActive')
    .lean()

  if (!updated) {
    return res.status(409).json({
      message: 'Appointment status changed concurrently. Please refresh and try again.',
      errors: [],
    })
  }

  return res.status(200).json({
    message: 'Appointment cancelled successfully. The time slot is now available.',
    data: formatAppointment(updated),
  })
})

export default router
