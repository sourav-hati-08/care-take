import mongoose from 'mongoose'

const slotSchema = new mongoose.Schema(
  {
    // Always stored in UTC (representing a 30-minute Asia/Kolkata slot start)
    startAt: {
      type: Date,
      required: [true, 'Slot startAt timestamp is required'],
      unique: true, // prevents duplicate slots at the same start time
    },
    // Always stored in UTC (startAt + 30 minutes)
    endAt: {
      type: Date,
      required: [true, 'Slot endAt timestamp is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Frequently queried: active slots within a date range
slotSchema.index({ isActive: 1, startAt: 1 })

const Slot = mongoose.models.Slot || mongoose.model('Slot', slotSchema)

export default Slot
