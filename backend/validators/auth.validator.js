import { z } from 'zod'

const PHONE_PATTERN = /^\+?\d[\d\s-]{8,14}$/
const MAX_BCRYPT_BYTES = 72

// Password rule: minimum 8 characters and at most 72 UTF-8 bytes
// (bcrypt silently ignores characters past 72 bytes).
export const passwordSchema = z
  .string({ error: 'Password is required.' })
  .min(8, 'Password must be at least 8 characters long.')
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= MAX_BCRYPT_BYTES,
    `Password must be at most ${MAX_BCRYPT_BYTES} bytes long.`,
  )

// Normalizes emails consistently before validation, lookup, or storage.
export const normalizedEmailSchema = z
  .string({ error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Please provide a valid email address.'))

// Public registration schema: `.strict()` rejects unexpected privilege fields (e.g. role, isAdmin).
export const registerSchema = z
  .object({
    name: z
      .string({ error: 'Name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters long.')
      .max(80, 'Name must be at most 80 characters long.'),
    email: normalizedEmailSchema,
    phone: z
      .string({ error: 'Phone number is required.' })
      .trim()
      .regex(PHONE_PATTERN, 'Please provide a valid phone number.')
      .refine(
        (value) => value.replace(/\D/g, '').length >= 10,
        'Phone number must contain at least 10 digits.',
      ),
    password: passwordSchema,
  })
  .strict()

// Login schema: rejects unexpected fields and does not expose password rules beyond presence/limit.
export const loginSchema = z
  .object({
    email: normalizedEmailSchema,
    password: z
      .string({ error: 'Password is required.' })
      .min(1, 'Password is required.')
      .refine(
        (value) => Buffer.byteLength(value, 'utf8') <= MAX_BCRYPT_BYTES,
        'Invalid email or password.',
      ),
  })
  .strict()

// Used by `npm run create-admin` script (reads values from backend/.env).
export const createAdminEnvSchema = z.object({
  name: z
    .string({ error: 'ADMIN_NAME is required in backend/.env.' })
    .trim()
    .min(2, 'ADMIN_NAME must be at least 2 characters long.')
    .max(80, 'ADMIN_NAME must be at most 80 characters long.'),
  email: normalizedEmailSchema,
  phone: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine(
      (value) => value === '' || (PHONE_PATTERN.test(value) && value.replace(/\D/g, '').length >= 10),
      'ADMIN_PHONE must be empty or a valid phone number with at least 10 digits.',
    ),
  password: passwordSchema,
})
