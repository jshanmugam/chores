import React, { useState, useEffect } from 'react'
import { createChore, getMembers } from '../api'

const TODAY = new Date().toISOString().split('T')[0]

export default function AddChoreModal({ defaultDate, onClose, onCreated }) {
  const [members, setMembers] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: defaultDate?.date || TODAY,
    time: defaultDate?.time || '09:00',
    recurrence_type: 'none',
    recurrence_interval: 1,
    assigned_to: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getMembers().then(setMembers).catch(() => {})
  }, [])

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await createChore({
        title: form.title.trim(),
        description: form.description.trim() || null,
        date: form.date,
        time: form.time,
        recurrence_type: form.recurrence_type,
        recurrence_interval: Number(form.recurrence_interval),
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null
      })
      onCreated()
    } catch (err) {
      setError(err.message || 'Failed to create chore')
      setLoading(false)
    }
  }

  const recurrenceLabel = {
    daily: `day${form.recurrence_interval > 1 ? 's' : ''}`,
    weekly: `week${form.recurrence_interval > 1 ? 's' : ''}`,
    monthly: `month${form.recurrence_interval > 1 ? 's' : ''}`
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Add Chore</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="field">
            <label>Title <span className="required">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Clean the kitchen"
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Optional notes..."
              rows={2}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Date <span className="required">*</span></label>
              <input
                type="date"
                value={form.date}
                onChange={e => set('date', e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Time <span className="required">*</span></label>
              <input
                type="time"
                value={form.time}
                onChange={e => set('time', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Recurrence</label>
            <select
              value={form.recurrence_type}
              onChange={e => set('recurrence_type', e.target.value)}
            >
              <option value="none">One-time (no repeat)</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          {form.recurrence_type !== 'none' && (
            <div className="field recurrence-interval">
              <label>Repeat every</label>
              <div className="interval-row">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={form.recurrence_interval}
                  onChange={e => set('recurrence_interval', e.target.value)}
                  className="interval-input"
                />
                <span className="interval-unit">
                  {recurrenceLabel[form.recurrence_type]}
                </span>
                <span className="interval-hint">(up to 10 occurrences)</span>
              </div>
            </div>
          )}

          <div className="field">
            <label>Assign to</label>
            <select
              value={form.assigned_to}
              onChange={e => set('assigned_to', e.target.value)}
            >
              <option value="">— Unassigned —</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            {members.length === 0 && (
              <p className="field-hint">No team members yet. Add some via "Manage Team".</p>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create Chore'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
