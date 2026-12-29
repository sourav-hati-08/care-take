import { apiClient } from './client'

export async function requestServiceRecommendations({ requirements, budget }) {
  const { data } = await apiClient.post('/ai/recommend-services', {
    requirements,
    budget,
  })
  return data.data
}
