import OpenAI from 'openai'
import { env } from './env.js'

let client

// OpenAI is optional for the rest of the website, so validate only when an AI
// feature asks for this configuration rather than while the server starts.
export class OpenAIConfigurationError extends Error {
  constructor(missingVariables) {
    const variableList = missingVariables.join(', ')
    super(
      `OpenAI is not configured. Add ${variableList} to backend/.env before using AI features.`,
    )
    this.name = 'OpenAIConfigurationError'
    this.missingVariables = missingVariables
  }
}

function getOpenAISettings() {
  const missingVariables = []
  if (!env.openAiApiKey.trim()) missingVariables.push('OPENAI_API_KEY')
  if (!env.openAiModel.trim()) missingVariables.push('OPENAI_MODEL')

  if (missingVariables.length > 0) {
    throw new OpenAIConfigurationError(missingVariables)
  }

  return {
    apiKey: env.openAiApiKey,
    model: env.openAiModel,
  }
}

export function getOpenAIClient() {
  const settings = getOpenAISettings()
  if (!client) {
    client = new OpenAI({ apiKey: settings.apiKey })
  }
  return client
}

export function getOpenAIModel() {
  return getOpenAISettings().model
}

export function getOpenAIConfiguration() {
  return {
    client: getOpenAIClient(),
    model: getOpenAIModel(),
  }
}
