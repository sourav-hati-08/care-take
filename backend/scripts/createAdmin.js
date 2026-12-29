// One-off admin creation script: `npm run create-admin`
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE (optional), and ADMIN_PASSWORD from backend/.env.
// Never hardcodes an admin password and never promotes an existing customer automatically.

import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { connectDB } from '../config/db.js'
import { ensureDatabaseIndexes, User } from '../modules/models/index.js'
import { hashPassword } from '../utils/auth.js'
import { createAdminEnvSchema } from '../validators/auth.validator.js'
import { formatZodErrors } from '../validators/public.validator.js'

async function createAdmin() {
  const parsed = createAdminEnvSchema.safeParse({
    name: env.adminName || undefined,
    email: env.adminEmail || undefined,
    phone: env.adminPhone || '',
    password: env.adminPassword || undefined,
  })

  if (!parsed.success) {
    console.error('Missing or invalid admin environment variables in backend/.env:')
    for (const err of formatZodErrors(parsed.error)) {
      console.error(` - ${err.field}: ${err.message}`)
    }
    process.exit(1)
  }

  const { name, email, phone, password } = parsed.data

  try {
    await connectDB()
    await ensureDatabaseIndexes()

    const existing = await User.findOne({ email }).select('role email').lean()
    if (existing) {
      if (existing.role === 'admin') {
        console.log(`Admin account already exists for ${email}. No changes made.`)
      } else {
        console.error(
          `Cannot create admin: ${email} is already registered as a "${existing.role}" account. Use a separate email for the admin account.`,
        )
        process.exitCode = 1
      }
      return
    }

    const passwordHash = await hashPassword(password)

    await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'admin',
    })

    console.log(`Admin account created successfully for ${email}.`)
  } catch (error) {
    console.error('Failed to create admin account:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
