import { apiClient } from './client'

function normalizeService(service) {
  return {
    id: service._id || service.id,
    name: service.name,
    description: service.description,
    price: service.price,
    durationMinutes: service.durationMinutes || 30,
    image: service.imageUrl || null,
    imageAlt: service.name,
    isActive: service.isActive,
  }
}

export async function fetchActiveServices() {
  const { data } = await apiClient.get('/services')
  const list = Array.isArray(data?.data) ? data.data : []
  return list.map(normalizeService)
}

export async function fetchActiveServiceById(id) {
  const { data } = await apiClient.get(`/services/${id}`)
  return data?.data ? normalizeService(data.data) : null
}
