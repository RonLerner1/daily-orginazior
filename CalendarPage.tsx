import { useMemo, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import type { DateClickArg } from '@fullcalendar/interaction'
import type { EventClickArg, DateSelectArg } from '@fullcalendar/core'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

import { createEvent, deleteEvent, getAllEvents } from '../storage'

function toLocalInput(iso: string) {
  // מחזיר YYYY-MM-DDTHH:mm מותאם ל-local, בשביל input type=datetime-local
  const d = new Date(iso)
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

function nowLocalInput() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export default function CalendarPage() {
  const calRef = useRef<FullCalendar | null>(null)

  const [view, setView] = useState<'timeGridDay' | 'timeGridWeek'>('timeGridDay')

  // מצב רענון פשוט כדי שה־events יתעדכנו אחרי שמירה
  const [refreshKey, setRefreshKey] = useState(0)

  // טופס הוספה
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [start, setStart] = useState<string>(nowLocalInput())
  const [end, setEnd] = useState<string>('')

  // חלון צפייה
  const [selectedInfo, setSelectedInfo] = useState<{
    id: string
    title: string
    start: string
    end: string
  } | null>(null)

  const events = useMemo(() => {
  void refreshKey

  return getAllEvents()
    .filter(e => e.start) // מגן מפני נתונים שבורים
    .map(e => ({
      id: e.id,
      title: e.title,
      start: new Date(e.start).toISOString(),
      end: e.end
        ? new Date(e.end).toISOString()
        : new Date(e.start).toISOString(),
      allDay: false
    }))
}, [refreshKey])

  function changeTo(next: 'timeGridDay' | 'timeGridWeek') {
    setView(next)
    const api = calRef.current?.getApi()
    api?.changeView(next)
  }

  function openCreateAt(startIso: string, endIso?: string) {
    setTitle('')
    setStart(toLocalInput(startIso))
    setEnd(endIso ? toLocalInput(endIso) : '')
    setShowForm(true)
  }

  function onDateClick(arg: DateClickArg) {
    // לחיצה על שעה בלוח -> פתיחת טופס
    openCreateAt(arg.dateStr)
  }

  function onSelect(arg: DateSelectArg) {
    // גרירה על טווח שעות -> פתיחת טופס עם start/end
    openCreateAt(arg.startStr, arg.endStr)
    // מנקה את ההדגשה
    arg.view.calendar.unselect()
  }

  function onEventClick(arg: EventClickArg) {
    // צפייה בלבד (כמו שביקשת)
    const ev = arg.event
    setSelectedInfo({
      id: ev.id,
      title: ev.title,
      start: ev.start ? ev.start.toISOString() : '',
      end: ev.end ? ev.end.toISOString() : ev.start ? ev.start.toISOString() : ''
    })
  }

  function save() {
    if (!title.trim()) return

    // datetime-local מחזיר בלי timezone -> ניצור Date מקומי ונמיר ל-ISO
    const startIso = new Date(start).toISOString()
    const endIso = end ? new Date(end).toISOString() : startIso

  createEvent({
    title,
    start: startIso,
    end: endIso,
    notes: ''
  })

    setShowForm(false)
    setRefreshKey(x => x + 1)
  }

  function removeSelected() {
    if (!selectedInfo) return
    deleteEvent(selectedInfo.id)
    setSelectedInfo(null)
    setRefreshKey(x => x + 1)
  }
  return (
    <div className="card">
      <h2>📅 לוח שנה</h2>

      {/* כפתורי מעבר תצוגה */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' }}>
        <button onClick={() => changeTo('timeGridDay')} disabled={view === 'timeGridDay'}>
          יום
        </button>
        <button onClick={() => changeTo('timeGridWeek')} disabled={view === 'timeGridWeek'}>
          שבוע
        </button>

        <div style={{ marginRight: 'auto' }} />
        <button onClick={() => openCreateAt(new Date().toISOString())}>➕ משימה חדשה</button>
      </div>

      <FullCalendar
        ref={calRef}
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridDay"
        headerToolbar={false}
        nowIndicator
        allDaySlot={false}
        selectable
        selectMirror
        slotMinTime="07:00:00"
        slotMaxTime="23:00:00"
        slotDuration="00:30:00"
        slotLabelInterval="01:00"
        expandRows
        height="auto"
        events={events}
        dateClick={onDateClick}
        select={onSelect}
        eventClick={onEventClick}
      />

      {/* טופס הוספה */}
      {showForm && (
        <div style={{ marginTop: 14, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>➕ הוספת משימה</h3>

          <label style={{ display: 'block', marginBottom: 6 }}>שם</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="לדוגמה: חדר כושר"
            style={{ width: '100%', marginBottom: 10 }}
          />

          <label style={{ display: 'block', marginBottom: 6 }}>התחלה</label>
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            style={{ width: '100%', marginBottom: 10 }}
          />

          <label style={{ display: 'block', marginBottom: 6 }}>סיום (אופציונלי)</label>
          <input
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            style={{ width: '100%', marginBottom: 12 }}
          />

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={save}>שמור</button>
            <button onClick={() => setShowForm(false)}>ביטול</button>
          </div>
        </div>
      )}

      {/* חלון צפייה באירוע */}
      {selectedInfo && (
        <div style={{ marginTop: 14, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>👀 צפייה במשימה</h3>
          <div><b>שם:</b> {selectedInfo.title}</div>
          <div><b>התחלה:</b> {new Date(selectedInfo.start).toLocaleString()}</div>
          <div><b>סיום:</b> {new Date(selectedInfo.end).toLocaleString()}</div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {/* אם אתה לא רוצה מחיקה בלוח שנה — תגיד לי ואסיר את הכפתור */}
            <button onClick={removeSelected}>מחק</button>
            <button onClick={() => setSelectedInfo(null)}>סגור</button>
          </div>
        </div>
      )}
    </div>
  )
}
