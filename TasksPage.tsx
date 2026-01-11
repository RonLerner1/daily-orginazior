import { useMemo, useState } from 'react'
import { getAllEvents, upsertEvent } from '../storage'

function isToday(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function TasksPage() {
  const [refresh, setRefresh] = useState(0)

  const todayEvents = useMemo(() => {
    void refresh
    return getAllEvents()
      .filter(e => isToday(e.start))
      .sort((a, b) => a.start.localeCompare(b.start))
  }, [refresh])

  const doneCount = todayEvents.filter(e => e.completed).length
  const notDoneCount = todayEvents.length - doneCount

  function toggleDone(id: string) {
    const ev = todayEvents.find(e => e.id === id)
    if (!ev) return
    upsertEvent({ ...ev, completed: !ev.completed })
    setRefresh(x => x + 1)
  }

  return (
    <div className="card">
      <h2>📝 משימות להיום</h2>

      {todayEvents.length === 0 && (
        <div style={{ opacity: 0.7 }}>אין משימות להיום</div>
      )}

      {todayEvents.map(ev => (
        <div
          key={ev.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 0'
          }}
        >
          <input
            type="checkbox"
            checked={!!ev.completed}
            onChange={() => toggleDone(ev.id)}
          />
          <div style={{ width: 60, opacity: 0.8 }}>
            {formatTime(ev.start)}
          </div>
          <div>{ev.title}</div>
        </div>
      ))}

      <hr />

      <div style={{ display: 'flex', gap: 16 }}>
        <div>✔️ בוצעו: {doneCount}</div>
        <div>❌ לא בוצעו: {notDoneCount}</div>
      </div>
    </div>
  )
}
