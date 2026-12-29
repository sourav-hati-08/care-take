import { z } from 'zod'
import { objectIdSchema } from './public.validator.js'

export const appointmentIdParamsSchema = z.object({
  id: objectIdSchema,
})

// Strict booking body: accepts ONLY serviceId and slotId.
// Any extra field (customerId, price, serviceName, role, status, etc.) is rejected with 400.
export const createAppointmentSchema = z
  .object({
    serviceId: objectIdSchema,
    slotId: objectIdSchema,
  })
  .strict()

export const myAppointmentsQuerySchema = z.object({
  status: z.enum(['booked', 'completed', 'cancelled']).optional(),
})

// Rejects unexpected body fields (like trying to pass { status: "completed" } to /cancel).
export const cancelAppointmentBodySchema = z.object({}).strict().optional()
