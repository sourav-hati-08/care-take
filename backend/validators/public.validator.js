import { z } from 'zod'
import { isValidCalendarDate } from '../utils/time.js'

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/

export const objectIdSchema = z
  .string()
  .trim()
  .regex(OBJECT_ID_PATTERN, 'Invalid MongoDB ID format.')

export const serviceIdParamsSchema = z.object({
  id: objectIdSchema,
})

export const slotsDateQuerySchema = z.object({
  date: z
    .string({
      error: 'Query parameter "date" is required (format: YYYY-MM-DD).',
    })
    .trim()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      'Query parameter "date" must use YYYY-MM-DD format.',
    )
    .refine(isValidCalendarDate, 'Query parameter "date" is not a valid calendar date.'),
})

// Formats Zod v4 validation issues into the project's consistent { message, errors } shape.
export function formatZodErrors(zodError) {
  return (zodError.issues || []).map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }))
}
