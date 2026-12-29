import { apiClient } from './client'

export async function fetchAdminStats() {
  const { data } = await apiClient.get('/admin/stats')
  return data.data
}

export async function fetchAdminServices(status) {
  const { data } = await apiClient.get('/admin/services', { params: status ? { status } : undefined })
  return data.data || []
}

export async function saveAdminService(service, id) {
  const { data } = id
    ? await apiClient.patch(`/admin/services/${id}`, service)
    : await apiClient.post('/admin/services', service)
  return data.data
}

export async function fetchAdminAppointments(params = {}) {
  const { data } = await apiClient.get('/admin/appointments', { params })
  return data.data || []
}

export async function setAdminAppointmentStatus(id, status) {
  const { data } = await apiClient.patch(`/admin/appointments/${id}/status`, { status })
  return data.data
}

export async function fetchAdminSlots(date) {
  const { data } = await apiClient.get('/admin/slots', { params: { date } })
  return data.data || []
}

export async function createAdminSlots(payload) {
  const { data } = await apiClient.post('/admin/slots', payload)
  return data
}

export async function setAdminSlotActive(id, isActive) {
  const { data } = await apiClient.patch(`/admin/slots/${id}`, { isActive })
  return data.data
}
