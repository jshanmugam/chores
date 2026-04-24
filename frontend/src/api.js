const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  return res.json()
}

// Members
export const getMembers = () => request('/members')
export const addMember = (name) => request('/members', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name })
})
export const deleteMember = (id) => request(`/members/${id}`, { method: 'DELETE' })

// Occurrences
export const getOccurrences = (start, end) =>
  request(`/occurrences?start=${start}&end=${end}`)

export const updateOccurrence = (id, data) => request(`/occurrences/${id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})
export const deleteOccurrence = (id) => request(`/occurrences/${id}`, { method: 'DELETE' })

// Chores
export const createChore = (data) => request('/chores', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})
export const deleteChore = (id) => request(`/chores/${id}`, { method: 'DELETE' })
