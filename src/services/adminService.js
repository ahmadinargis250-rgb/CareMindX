import { apiRequest } from '../lib/api.js'

export function getAdminDashboard() {
  return apiRequest('/api/admin/dashboard')
}

export function getAdminUsers(filters) {
  const query = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) query.set(key, String(value))
  })
  return apiRequest(`/api/admin/users?${query}`)
}

export function getAdminUser(id) {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`)
}

export function createAdminUser(user) {
  return apiRequest('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(user),
  })
}

export function updateAdminUser(id, changes) {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
}

export function updateAdminUserStatus(id, isActive) {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  })
}

export function updateAdminUserRole(id, role) {
  return apiRequest(`/api/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export function reviewPsychologistApplication(id, status) {
  return apiRequest(`/api/admin/psychologists/${encodeURIComponent(id)}/approval`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function getAdminActivity(limit = 50) {
  return apiRequest(`/api/admin/activity?limit=${encodeURIComponent(limit)}`)
}
