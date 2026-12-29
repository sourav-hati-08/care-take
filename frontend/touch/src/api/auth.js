import { apiClient } from './client'

export async function registerUser({ name, email, phone, password }) {
  const { data } = await apiClient.post('/auth/register', {
    name,
    email,
    phone,
    password,
  })
  return data.user
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post('/auth/login', {
    email,
    password,
  })
  return data.user
}

export async function logoutUser() {
  await apiClient.post('/auth/logout')
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get('/auth/me')
  return data.user
}
