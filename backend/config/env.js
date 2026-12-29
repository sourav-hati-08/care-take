import dotenv from 'dotenv'

// Load variables from backend/.env into process.env before reading them.
dotenv.config()

function parseAllowedOrigins(rawValue) {
  if (!rawValue) return []
  return rawValue
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  authCookieName: 'tc_token',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  allowedOrigins: parseAllowedOrigins(
    process.env.FRONTEND_URL || 'http://localhost:5173',
  ),
  // Optional at server startup — OpenAI is only used later for the AI Beauty Advisor.
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || '',
  // Optional seed variables used ONLY by `npm run create-admin` (never hardcoded).
  adminName: process.env.ADMIN_NAME || '',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPhone: process.env.ADMIN_PHONE || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
}
