import { apiClient } from './client'

export async function fetchAvailableSlots(date) {
  const { data } = await apiClient.get('/slots', {
    params: { date },
  })
  const list = Array.isArray(data?.data) ? data.data : []
  return list.map((slot) => ({
    id: slot._id || slot.id,
    startAt: slot.startAt,
    endAt: slot.endAt,
    isActive: slot.isActive,
  }))
}
