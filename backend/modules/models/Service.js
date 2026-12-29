import mongoose from 'mongoose'

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      unique: true,
      maxlength: [100, 'Service name must be at most 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: [600, 'Service description must be at most 600 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Price must be a non-negative whole number in INR',
      },
    },
    durationMinutes: {
      type: Number,
      required: true,
      default: 30,
      enum: {
        values: [30],
        message: 'Every service uses a fixed 30-minute appointment slot',
      },
      immutable: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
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

// Frequently queried: active services ordered by price or name
serviceSchema.index({ isActive: 1, price: 1, name: 1 })

const Service =
  mongoose.models.Service || mongoose.model('Service', serviceSchema)

export default Service
