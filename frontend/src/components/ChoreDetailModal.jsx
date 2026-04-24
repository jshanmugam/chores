import React, { useState, useEffect } from 'react'
import { updateOccurrence, deleteOccurrence, deleteChore, getMembers } from '../api'

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })
}

function formatTime(timeStr) {
  const [h, min] = timeStr.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(min).padStart(2, '0')} ${ampm}`
}

const RECURRENCE_LABELS = {
  none: 'One-time',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly'
}

export default function ChoreDetailModal({ occurrence, onClose, onUpdated, onDeleted }) {
  const [members, setMembers] = useState([])
  const [completed, setCompleted] = useState(occurrence.completed)
  const [assignedTo, setAssignedTo] = useState(
    occurrence.assigned_to != null ? String(occurrence.assigned_to) : ''
  )
  const [loading, setLoading] = useState(false)
  const [showDeleteMenu, setShowDeleteMenu] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getMembers().then(setMembers).catch(() => {})
  }, [])

  const isDirty =
    completed !== occurrence.completed ||
    (assignedTo ? Number(assignedTo) : null) !== occurrence.assigned_to

  const handleSave = async () => {
    setLoading(true)
    setError('')
    try {
      await updateOccurrence(occurrence.id, {
        completed,
        assigned_to: assignedTo ? Number(assignedTo) : null
      })
      onUpdated()
    } catch (err) {
      setError(err.message || 'Failed to save')
      setLoading(false)
    }
  }

  const handleDeleteOne = async () => {
    setLoading(true)
    try {
      await deleteOccurrence(occurrence.id)
      onDeleted()
    } catch (err) {
      setError(err.message || 'Failed to delete')
      setLoading(false)
    }
  }

  const handleDeleteAll = async () => {
    setLoading(true)
    try {
      await deleteChore(occurrence.chore_id)
      onDeleted()
    } catch (err) {
      setError(err.message || 'Failed to delete')
      setLoading(false)
    }
  }

  const recurrenceText = occurrence.recurrence_type === 'none'
    ? 'One-time'
    : `${RECURRENCE_LABELS[occurrence.recurrence_type]}, every ${occurrence.recurrence_interval} ${
        occurrence.recurrence_type === 'daily' ? 'day' :
        occurrence.recurrence_type === 'weekly' ? 'week' : 'month'
      }${occurrence.recurrence_interval > 1 ? 's' : ''}`

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{occurrence.title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {occurrence.description && (
            <p className="chore-description">{occurrence.description}</p>
          )}

          <div className="chore-meta">
            <div className="meta-row">
              <span className="meta-icon">📅</span>
              <span>{formatDate(occurrence.date)} at {formatTime(occurrence.time)}</span>
            </div>
            <div className="meta-row">
              <span className="meta-icon">🔁</span>
              <span>{recurrenceText}</span>
            </div>
          </div>

          <div className="field">
            <label>Assign to</label>
            <select
              value={assignedTo}
              onChange={e => setAssignedTo(e.target.value)}
            >
              <option value="">— Unassigned —</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={completed}
              onChange={e => setCompleted(e.target.checked)}
            />
            <span>Mark as completed</span>
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-footer detail-footer">
            <div className="footer-left">
              {!showDeleteMenu ? (
                <button
                  type="button"
                  className="btn btn-danger-ghost"
                  onClick={() => setShowDeleteMenu(true)}
                  disabled={loading}
                >
                  Delete
                </button>
              ) : (
                <div className="delete-menu">
                  <span className="delete-menu-label">Delete:</span>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleDeleteOne}
                    disabled={loading}
                  >
                    This occurrence
                  </button>
                  {occurrence.recurrence_type !== 'none' && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={handleDeleteAll}
                      disabled={loading}
                    >
                      All occurrences
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowDeleteMenu(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="footer-right">
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSave}
                disabled={loading || !isDirty}
              >
                {loading ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
