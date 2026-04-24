import React, { useRef, useEffect, useCallback } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { getOccurrences } from '../api'

// Assign consistent colors to members
const PALETTE = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
]
const colorMap = new Map()
let colorIdx = 0

function memberColor(memberId) {
  if (!memberId) return '#64748B'
  if (!colorMap.has(memberId)) {
    colorMap.set(memberId, PALETTE[colorIdx % PALETTE.length])
    colorIdx++
  }
  return colorMap.get(memberId)
}

function toDateStr(date) {
  return date.toISOString().split('T')[0]
}

export default function CalendarView({ refreshKey, onEventClick, onDateClick }) {
  const calendarRef = useRef(null)
  const isFirstRender = useRef(true)

  // Refetch when parent signals a data change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    calendarRef.current?.getApi().refetchEvents()
  }, [refreshKey])

  const fetchEvents = useCallback(async (fetchInfo, successCallback, failureCallback) => {
    try {
      const start = toDateStr(fetchInfo.start)
      const end = toDateStr(fetchInfo.end)
      const occurrences = await getOccurrences(start, end)

      const events = occurrences.map(occ => {
        const color = occ.completed ? '#9CA3AF' : memberColor(occ.assigned_to)
        return {
          id: String(occ.id),
          title: occ.assigned_name
            ? `${occ.title} · ${occ.assigned_name}`
            : occ.title,
          start: `${occ.date}T${occ.time}`,
          backgroundColor: color,
          borderColor: color,
          textColor: '#fff',
          classNames: occ.completed ? ['fc-event-completed'] : [],
          extendedProps: occ
        }
      })

      successCallback(events)
    } catch (err) {
      failureCallback(err)
    }
  }, [])

  return (
    <div className="calendar-wrapper">
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        }}
        buttonText={{
          today: 'Today',
          month: 'Month',
          week: 'Week',
          day: 'Day'
        }}
        events={fetchEvents}
        editable={false}
        selectable={false}
        dateClick={onDateClick}
        eventClick={(info) => onEventClick(info.event.extendedProps)}
        height="auto"
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          meridiem: 'short'
        }}
        nowIndicator={true}
        dayMaxEvents={4}
      />
    </div>
  )
}
