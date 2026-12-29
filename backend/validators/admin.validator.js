import { z } from 'zod'
import { isValidCalendarDate } from '../utils/time.js'
import { objectIdSchema } from './public.validator.js'

const HALF_HOUR_TIME_PATTERN = /^([01]\d|2[0-3]):(00|30)$/

// Allows empty string, safe local /images/... path, or http(s) URL (blocks javascript: XSS URLs).
const safeImageUrlSchema = z
  .string()
  .trim()
  .max(500, 'Image URL must be at most 500 characters.')
  .refine(
    (value) =>
      value === '' ||
      value.startsWith('/') ||
      value.startsWith('http://') ||
      value.startsWith('https://'),
    'Image URL must be empty, a relative path starting with "/", or an http(s) URL.',
  )

const validIstDateSchema = z
  .string({ error: 'Date is required (format: YYYY-MM-DD).' })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.')
  .refine(isValidCalendarDate, 'Date is not a valid calendar date.')

const halfHourTimeSchema = z
  .string({ error: 'Time is required (format: HH:mm).' })
  .trim()
  .regex(
    HALF_HOUR_TIME_PATTERN,
    'Time must use 24-hour HH:mm format aligned to :00 or :30 half-hour boundaries.',
  )

function timeToMinutes(timeString) {
  const [hour, minute] = timeString.split(':').map(Number)
  return hour * 60 + minute
}

export const idParamsSchema = z.object({
  id: objectIdSchema,
})

// ---- Services ----
export const adminServicesQuerySchema = z.object({
  status: z.enum(['active', 'inactive']).optional(),
})

export const createServiceSchema = z
  .object({
    name: z
      .string({ error: 'Service name is required.' })
      .trim()
      .min(2, 'Service name must be at least 2 characters.')
      .max(100, 'Service name must be at most 100 characters.'),
    description: z
      .string({ error: 'Service description is required.' })
      .trim()
      .min(5, 'Service description must be at least 5 characters.')
      .max(600, 'Service description must be at most 600 characters.'),
    price: z
      .number({ error: 'Price must be a whole number in INR.' })
      .int('Price must be a whole integer in INR.')
      .min(0, 'Price cannot be negative.'),
    imageUrl: safeImageUrlSchema.optional().default(''),
    isActive: z.boolean().optional().default(true),
  })
  .strict()

export const updateServiceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Service name must be at least 2 characters.')
      .max(100, 'Service name must be at most 100 characters.')
      .optional(),
    description: z
      .string()
      .trim()
      .min(5, 'Service description must be at least 5 characters.')
      .max(600, 'Service description must be at most 600 characters.')
      .optional(),
    price: z
      .number({ error: 'Price must be a whole number in INR.' })
      .int('Price must be a whole integer in INR.')
      .min(0, 'Price cannot be negative.')
      .optional(),
    imageUrl: safeImageUrlSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    'Provide at least one field to update.',
  )

// ---- Appointments ----
export const adminAppointmentsQuerySchema = z.object({
  date: validIstDateSchema.optional(),
  status: z.enum(['booked', 'completed', 'cancelled']).optional(),
})

export const updateAppointmentStatusSchema = z
  .object({
    status: z.enum(['completed', 'cancelled'], {
      error: 'Status must be either "completed" or "cancelled".',
    }),
  })
  .strict()

// ---- Slots ----
export const adminSlotsQuerySchema = z.object({
  date: validIstDateSchema.optional(),
})

const createSingleSlotSchema = z
  .object({
    date: validIstDateSchema,
    time: halfHourTimeSchema,
  })
  .strict()

const createSlotRangeSchema = z
  .object({
    date: validIstDateSchema,
    startTime: halfHourTimeSchema,
    endTime: halfHourTimeSchema,
  })
  .strict()
  .refine(
    (data) => timeToMinutes(data.endTime) > timeToMinutes(data.startTime),
    'endTime must be later than startTime.',
  )

export const createSlotsSchema = z.union([
  createSingleSlotSchema,
  createSlotRangeSchema,
])

export const updateSlotStatusSchema = z
  .object({
    isActive: z.boolean({
      error: 'isActive must be a boolean (true or false).',
    }),
  })
  .strict()

export { timeToMinutes }
