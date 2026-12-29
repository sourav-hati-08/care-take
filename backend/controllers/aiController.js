import { OpenAIConfigurationError } from '../config/openai.js'
import {
  AIResponseFormatError,
  AIServiceUnavailableError,
  recommendServices,
  validateRecommendationRequest,
} from '../services/aiService.js'
import { formatZodErrors } from '../validators/public.validator.js'

export async function recommendServicesController(req, res, next) {
  const parsed = validateRecommendationRequest(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid service recommendation request.',
      errors: formatZodErrors(parsed.error),
    })
  }

  try {
    const data = await recommendServices(parsed.data)
    return res.status(200).json({
      message: data.recommendations.length > 0
        ? 'Service recommendations created successfully.'
        : 'No suitable services were found for this request and budget.',
      data,
    })
  } catch (error) {
    if (error instanceof OpenAIConfigurationError) {
      return res.status(503).json({ message: error.message, errors: [] })
    }
    if (error instanceof AIServiceUnavailableError || error instanceof AIResponseFormatError) {
      return res.status(error.statusCode).json({
        message: error.message,
        errors: [],
      })
    }
    return next(error)
  }
}
