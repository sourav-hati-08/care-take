import { apiClient } from './client'

export async function createAppointment({ serviceId, slotId }) {
  // Backend strictly accepts ONLY serviceId and slotId.
  const { data } = await apiClient.post('/appointments', {
    serviceId,
    slotId,
  })
  return data.data
}

export async function fetchMyAppointments(status) {
  const params = status ? { status } : undefined
  const { data } = await apiClient.get('/appointments/my', { params })
  return Array.isArray(data?.data) ? data.data : []
}

export async function cancelAppointment(appointmentId) {
  const { data } = await apiClient.patch(`/appointments/${appointmentId}/cancel`)
  return data.data
}
