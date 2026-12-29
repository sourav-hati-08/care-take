import mongoose from 'mongoose'
import { env } from './env.js'

// Connects Mongoose to MongoDB before the HTTP server starts listening.
export async function connectDB() {
  if (!env.mongoUri.trim()) {
    throw new Error(
      'MONGODB_URI is empty. Paste your MongoDB connection string into backend/.env and restart the server.',
    )
  }

  const connection = await mongoose.connect(env.mongoUri)
  console.log(`MongoDB connected: ${connection.connection.host}`)
  return connection
}
