import React, { useState, useCallback } from 'react'
import CalendarView from './components/CalendarView'
import AddChoreModal from './components/AddChoreModal'
import ChoreDetailModal from './components/ChoreDetailModal'
import MembersPanel from './components/MembersPanel'

export default function App() {
  const [showAddChore, setShowAddChore] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [selectedOccurrence, setSelectedOccurrence] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [defaultDate, setDefaultDate] = useState(null)

  const refresh = useCallback(() => setRefreshKey(k => k + 1), [])

  const handleDateClick = (info) => {
    const dateStr = info.dateStr
    const date = dateStr.split('T')[0]
    const time = dateStr.includes('T') ? dateStr.split('T')[1].slice(0, 5) : '09:00'
    setDefaultDate({ date, time })
    setShowAddChore(true)
  }

  const handleOpenAddChore = () => {
    setDefaultDate(null)
    setShowAddChore(true)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <span className="header-icon">🧹</span>
          <h1 className="header-title">Office Chore Manager</h1>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleOpenAddChore}>
            + Add Chore
          </button>
          <button className="btn btn-secondary" onClick={() => setShowMembers(true)}>
            Manage Team
          </button>
        </div>
      </header>

      <main className="main">
        <CalendarView
          refreshKey={refreshKey}
          onEventClick={(occurrence) => setSelectedOccurrence(occurrence)}
          onDateClick={handleDateClick}
        />
      </main>

      {showAddChore && (
        <AddChoreModal
          defaultDate={defaultDate}
          onClose={() => setShowAddChore(false)}
          onCreated={() => { setShowAddChore(false); refresh() }}
        />
      )}

      {selectedOccurrence && (
        <ChoreDetailModal
          occurrence={selectedOccurrence}
          onClose={() => setSelectedOccurrence(null)}
          onUpdated={() => { setSelectedOccurrence(null); refresh() }}
          onDeleted={() => { setSelectedOccurrence(null); refresh() }}
        />
      )}

      {showMembers && (
        <MembersPanel onClose={() => setShowMembers(false)} />
      )}
    </div>
  )
}
