import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'customerId is required'],
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'serviceId is required'],
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      required: [true, 'slotId is required'],
    },
    // Snapshot fields preserve historical service info even if the service changes later
    serviceName: {
      type: String,
      required: [true, 'serviceName snapshot is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'price snapshot is required'],
      min: [0, 'Price snapshot cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price snapshot must be a non-negative integer in INR',
      },
    },
    status: {
      type: String,
      enum: ['booked', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
  },
)

// Database-level protection: prevents more than one non-cancelled appointment on the same slot.
// Cancelled appointments are excluded so a cancelled future slot can be booked again.
appointmentSchema.index(
  { slotId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'completed'] },
    },
    name: 'unique_active_appointment_per_slot',
  },
)

// Frequently queried indexes for customer history and admin status filtering
appointmentSchema.index({ customerId: 1, createdAt: -1 })
appointmentSchema.index({ status: 1, createdAt: -1 })
appointmentSchema.index({ serviceId: 1 })

const Appointment =
  mongoose.models.Appointment ||
  mongoose.model('Appointment', appointmentSchema)

export default Appointment
