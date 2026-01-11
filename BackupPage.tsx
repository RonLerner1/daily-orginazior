import React from 'react'
import { exportAll, importAll, type BackupBlob } from '../storage'

export default function BackupPage() {

  function downloadBackup() {
    const data = exportAll()

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `daily-organizer-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`
    a.click()

    URL.revokeObjectURL(url)
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as BackupBlob

      if (!confirm('הייבוא יחליף את כל הנתונים הקיימים. להמשיך?')) return

      importAll(parsed)
      alert('השחזור בוצע בהצלחה')
    } catch (err) {
      alert('קובץ גיבוי לא תקין')
    } finally {
      // מאפשר לבחור שוב את אותו קובץ
      e.target.value = ''
    }
  }

  return (
    <div className="card">
      <h2>💾 גיבוי ושחזור</h2>

      <div className="muted">
        הנתונים נשמרים מקומית בדפדפן. מומלץ להוריד גיבוי מדי פעם.
      </div>

      <div className="row" style={{ marginTop: 10 }}>
        <button className="primary" onClick={downloadBackup}>
          הורד גיבוי
        </button>
      </div>

      <hr />

      <label className="small">שחזור מקובץ (JSON)</label>
      <input
        type="file"
        accept="application/json"
        onChange={onImport}
      />
    </div>
  )
}
