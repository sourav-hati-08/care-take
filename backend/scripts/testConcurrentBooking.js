// Repeatable concurrent booking verification script: `npm run test:concurrency`
// Creates temporary isolated test records, fires 5 simultaneous booking inserts
// against the same slotId, verifies exactly 1 succeeds and 4 fail with MongoDB
// duplicate key error 11000, verifies cancelling frees the slot for re-booking,
// and cleans up ONLY its own temporary records afterwards.

import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import {
  Appointment,
  ensureDatabaseIndexes,
  Service,
  Slot,
  User,
} from '../modules/models/index.js'

const CONCURRENT_REQUESTS = 5
const TAG = `__concurrency_test_${Date.now()}`

async function runConcurrentBookingTest() {
  let createdUsers = []
  let createdService = null
  let createdSlot = null

  try {
    await connectDB()
    await ensureDatabaseIndexes()

    // 1. Confirm partial unique index actually exists in MongoDB
    const indexes = await Appointment.collection.indexes()
    const partialIndex = indexes.find(
      (idx) =>
        idx.name === 'unique_active_appointment_per_slot' && idx.unique === true,
    )
    assert.ok(
      partialIndex,
      'Missing MongoDB index: unique_active_appointment_per_slot',
    )
    console.log('✓ Confirmed partial unique index exists in MongoDB')

    // 2. Create isolated temporary users, service, and far-future 30-min slot
    createdUsers = await User.insertMany(
      Array.from({ length: CONCURRENT_REQUESTS }, (_, idx) => ({
        name: `Test Customer ${idx + 1}`,
        email: `${TAG}_${idx + 1}@example.invalid`,
        phone: '9999999999',
        passwordHash: 'not-used-for-login',
        role: 'customer',
      })),
    )

    createdService = await Service.create({
      name: `${TAG}_Service`,
      description: 'Temporary service created only for concurrency test',
      price: 499,
      durationMinutes: 30,
      isActive: true,
    })

    // Pick a far-future 30-min UTC slot unlikely to collide with real salon data
    const futureStart = new Date('2099-12-31T10:00:00.000Z')
    const futureEnd = new Date(futureStart.getTime() + 30 * 60 * 1000)

    // Use a random far-future timestamp offset per run to keep test repeatable
    const offsetMinutes = (Date.now() % 10000) * 30
    const startAt = new Date(futureStart.getTime() + offsetMinutes * 60 * 1000)
    const endAt = new Date(startAt.getTime() + 30 * 60 * 1000)
    assert.ok(futureEnd > futureStart)

    createdSlot = await Slot.create({ startAt, endAt, isActive: true })

    // 3. Fire CONCURRENT_REQUESTS simultaneous bookings against the exact same slotId
    const results = await Promise.allSettled(
      createdUsers.map((user) =>
        Appointment.create({
          customerId: user._id,
          serviceId: createdService._id,
          slotId: createdSlot._id,
          serviceName: createdService.name,
          price: createdService.price,
          status: 'booked',
        }),
      ),
    )

    const fulfilled = results.filter((r) => r.status === 'fulfilled')
    const duplicateKeyRejected = results.filter(
      (r) => r.status === 'rejected' && r.reason?.code === 11000,
    )

    assert.equal(
      fulfilled.length,
      1,
      `Expected exactly 1 booking to succeed, got ${fulfilled.length}`,
    )
    assert.equal(
      duplicateKeyRejected.length,
      CONCURRENT_REQUESTS - 1,
      `Expected ${CONCURRENT_REQUESTS - 1} duplicate key (11000) errors, got ${duplicateKeyRejected.length}`,
    )
    console.log(
      `✓ Simultaneous test passed: 1 succeeded, ${duplicateKeyRejected.length} rejected with duplicate-key error 11000`,
    )

    // 4. Cancel the winning appointment and verify the slot can be booked again
    const winner = fulfilled[0].value
    await Appointment.findByIdAndUpdate(winner._id, {
      $set: { status: 'cancelled' },
    })

    const rebooked = await Appointment.create({
      customerId: createdUsers[0]._id,
      serviceId: createdService._id,
      slotId: createdSlot._id,
      serviceName: createdService.name,
      price: createdService.price,
      status: 'booked',
    })
    assert.ok(rebooked._id)
    console.log('✓ Cancelled slot released and successfully re-booked')

    // 5. Verify a second booking still fails while rebooked is active
    let blockedAgain = false
    try {
      await Appointment.create({
        customerId: createdUsers[1]._id,
        serviceId: createdService._id,
        slotId: createdSlot._id,
        serviceName: createdService.name,
        price: createdService.price,
        status: 'booked',
      })
    } catch (error) {
      blockedAgain = error?.code === 11000
    }
    assert.equal(blockedAgain, true, 'Expected duplicate key 11000 on active rebooked slot')
    console.log('✓ Duplicate booking blocked again after re-booking')

    console.log('\nALL CONCURRENCY TESTS PASSED!')
  } catch (error) {
    console.error('Concurrency test FAILED:', error.message)
    process.exitCode = 1
  } finally {
    // Clean up ONLY temporary records created by this test run
    if (createdSlot) {
      await Appointment.deleteMany({ slotId: createdSlot._id })
      await Slot.deleteOne({ _id: createdSlot._id })
    }
    if (createdService) {
      await Service.deleteOne({ _id: createdService._id })
    }
    if (createdUsers.length > 0) {
      await User.deleteMany({ _id: { $in: createdUsers.map((u) => u._id) } })
    }
    await mongoose.disconnect()
  }
}

runConcurrentBookingTest()
