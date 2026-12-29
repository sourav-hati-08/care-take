import User from './User.js'
import Service from './Service.js'
import Slot from './Slot.js'
import Appointment from './Appointment.js'

// Builds all required MongoDB indexes (including the partial unique index on Appointment.slotId).
// Call this after connecting to MongoDB and before accepting requests.
export async function ensureDatabaseIndexes() {
  await Promise.all([
    User.init(),
    Service.init(),
    Slot.init(),
    Appointment.init(),
  ])
  console.log('MongoDB indexes verified and ready.')
}

export { User, Service, Slot, Appointment }
