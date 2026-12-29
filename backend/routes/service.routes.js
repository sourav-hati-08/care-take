import { Router } from 'express'
import { Service } from '../modules/models/index.js'
import {
  formatZodErrors,
  serviceIdParamsSchema,
} from '../validators/public.validator.js'

const router = Router()

// GET /api/services — returns only active salon services.
router.get('/services', async (req, res) => {
  const services = await Service.find({ isActive: true })
    .select('name description price durationMinutes imageUrl isActive createdAt updatedAt')
    .sort({ price: 1, name: 1 })
    .lean()

  res.status(200).json({
    data: services,
  })
})

// GET /api/services/:id — validates MongoDB ObjectId and returns one active service.
router.get('/services/:id', async (req, res) => {
  const parsed = serviceIdParamsSchema.safeParse(req.params)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid service ID.',
      errors: formatZodErrors(parsed.error),
    })
  }

  const service = await Service.findOne({
    _id: parsed.data.id,
    isActive: true,
  })
    .select('name description price durationMinutes imageUrl isActive createdAt updatedAt')
    .lean()

  if (!service) {
    return res.status(404).json({
      message: 'Active service not found.',
      errors: [],
    })
  }

  return res.status(200).json({
    data: service,
  })
})

export default router
