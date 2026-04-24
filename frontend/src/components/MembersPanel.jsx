import React, { useState, useEffect, useRef } from 'react'
import { getMembers, addMember, deleteMember } from '../api'

export default function MembersPanel({ onClose }) {
  const [members, setMembers] = useState([])
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    getMembers().then(setMembers).catch(() => {})
    inputRef.current?.focus()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    setLoading(true)
    setError('')
    try {
      await addMember(newName.trim())
      const updated = await getMembers()
      setMembers(updated)
      setNewName('')
    } catch (err) {
      setError(err.message || 'Failed to add member')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteMember(id)
      setMembers(m => m.filter(x => x.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to remove member')
    } finally {
      setConfirmDelete(null)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-narrow">
        <div className="modal-header">
          <h2>Manage Team</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleAdd} className="add-member-form">
            <input
              ref={inputRef}
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Member name"
              className="add-member-input"
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !newName.trim()}>
              Add
            </button>
          </form>

          {error && <p className="form-error">{error}</p>}

          {members.length === 0 ? (
            <p className="empty-state">No team members yet. Add someone above.</p>
          ) : (
            <ul className="members-list">
              {members.map(member => (
                <li key={member.id} className="member-item">
                  <div className="member-avatar">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="member-name">{member.name}</span>

                  {confirmDelete === member.id ? (
                    <div className="confirm-delete">
                      <span>Remove?</span>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(member.id)}
                      >
                        Yes
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setConfirmDelete(null)}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn btn-ghost btn-sm member-remove"
                      onClick={() => setConfirmDelete(member.id)}
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </div>
  )
}
