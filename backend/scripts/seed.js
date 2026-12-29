// Idempotent development seed script for Touch Care.
// - Inserts 6 sample services (30 min each, whole INR prices) if missing.
// - Generates future 30-minute slots for the next 7 days (10:00 AM – 6:00 PM Asia/Kolkata).
// - Never deletes existing data or overwrites existing services/slots.
// - Never creates fake customer appointments.

import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { ensureDatabaseIndexes, Service, Slot } from '../modules/models/index.js'
import {
  addDaysIST,
  generateDaySlotsUTC,
  getTodayIST,
  SALON_TIMEZONE,
} from '../utils/time.js'

const SEED_SERVICES = [
  {
    name: 'Classic Haircut',
    description:
      'Clean, tailored haircut suited to your face shape and hair texture, finished with neat styling.',
    price: 499,
    durationMinutes: 30,
    imageUrl: '/images/service-haircut.jpg',
    isActive: true,
  },
  {
    name: 'Refreshing Facial',
    description:
      'Gentle express facial combining mild cleansing, hydration, and soothing massage for refreshed skin.',
    price: 599,
    durationMinutes: 30,
    imageUrl: '/images/service-glow-facial.jpg',
    isActive: true,
  },
  {
    name: 'Manicure',
    description:
      'Nail shaping, gentle cuticle care, light hand moisturizing, and clean salon finish.',
    price: 399,
    durationMinutes: 30,
    imageUrl: 'https://placehold.co/800x600/f2ece6/655d56?text=Manicure',
    isActive: true,
  },
  {
    name: 'Pedicure',
    description:
      'Warm foot soak, light exfoliation, nail grooming, and hydrating cream finish for tired feet.',
    price: 499,
    durationMinutes: 30,
    imageUrl: '/images/service-pedicure.jpg',
    isActive: true,
  },
  {
    name: 'Relaxing Head Massage',
    description:
      'Calming scalp and temple massage designed to ease everyday tension and refresh your senses.',
    price: 349,
    durationMinutes: 30,
    imageUrl:
      'https://placehold.co/800x600/f2ece6/655d56?text=Head+Massage',
    isActive: true,
  },
  // Sixth service added so the seed matches the requested count of six services
  {
    name: 'Hair Spa',
    description:
      'Quick nourishing scalp and strand treatment to restore softness, moisture, and natural shine.',
    price: 799,
    durationMinutes: 30,
    imageUrl: 'https://placehold.co/800x600/f2ece6/655d56?text=Hair+Spa',
    isActive: true,
  },
]

const DAYS_TO_SEED = 7
const START_HOUR_IST = 10
const END_HOUR_IST = 18

async function seedDatabase() {
  try {
    await connectDB()
    await ensureDatabaseIndexes()

    // 1. Seed services idempotently without overwriting existing documents
    let servicesCreated = 0
    let servicesSkipped = 0

    for (const serviceData of SEED_SERVICES) {
      const result = await Service.updateOne(
        { name: serviceData.name },
        { $setOnInsert: serviceData },
        { upsert: true },
      )
      if (result.upsertedCount > 0) {
        servicesCreated += 1
      } else {
        servicesSkipped += 1
      }
    }

    // 2. Generate future 30-minute slots for the next 7 days (10:00 AM – 6:00 PM IST)
    const todayIST = getTodayIST()
    const now = new Date()
    const slotOperations = []

    for (let dayOffset = 0; dayOffset < DAYS_TO_SEED; dayOffset += 1) {
      const istDate = addDaysIST(todayIST, dayOffset)
      const daySlots = generateDaySlotsUTC(
        istDate,
        START_HOUR_IST,
        END_HOUR_IST,
      )

      for (const slot of daySlots) {
        // Only generate future slots
        if (slot.startAt <= now) continue

        slotOperations.push({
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
        })
      }
    }

    let slotsCreated = 0
    let slotsSkipped = 0

    if (slotOperations.length > 0) {
      const bulkResult = await Slot.bulkWrite(slotOperations, { ordered: false })
      slotsCreated = bulkResult.upsertedCount || 0
      slotsSkipped = slotOperations.length - slotsCreated
    }

    console.log('Seed complete (no existing data deleted, no fake appointments created).')
    console.log(`Timezone: ${SALON_TIMEZONE}`)
    console.log(
      `Services -> created: ${servicesCreated}, already existed: ${servicesSkipped}`,
    )
    console.log(
      `Slots    -> created: ${slotsCreated}, already existed: ${slotsSkipped}`,
    )
  } catch (error) {
    console.error('Seed failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedDatabase()
