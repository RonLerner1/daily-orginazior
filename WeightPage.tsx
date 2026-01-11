import { useMemo, useState } from 'react'
import { createWeight, deleteWeight, getAllWeights, getProfile, saveProfile, upsertWeight } from '../storage'
import { bmiCategory, bmiValue, todayISO } from '../utils/date'

export default function WeightPage() {
  const profile = getProfile()
  const [heightCm, setHeightCm] = useState<string>(profile.heightCm ? String(profile.heightCm) : '')
  const [age, setAge] = useState<string>(profile.age ? String(profile.age) : '')
  const [date, setDate] = useState(todayISO())
  const [weight, setWeight] = useState('')

  const weights = getAllWeights()
  const todays = weights.find(w => w.date === date)

  const computed = useMemo(() => {
    const h = Number(heightCm)
    const w = Number(weight || (todays?.weight ?? ''))
    if (!h || !w) return null
    const bmi = bmiValue(w, h)
    const cat = bmiCategory(bmi)
    return { bmi, cat }
  }, [heightCm, weight, todays])

  function saveProfileOnly() {
    const h = Number(heightCm)
    const a = age ? Number(age) : undefined
    if (!h) return alert('אנא הזן גובה בס״מ')
    saveProfile({ heightCm: h, age: a && !Number.isNaN(a) ? a : undefined })
    alert('הפרופיל נשמר')
  }

  function saveEntry() {
    const h = Number(heightCm)
    if (!h) return alert('כדי לחשב BMI צריך גובה. הזן גובה בס״מ ושמור פרופיל.')
    const w = Number(weight)
    if (!w || Number.isNaN(w)) return alert('אנא הזן משקל תקין')

    // 1 entry per day (upsert by date)
    upsertWeight(createWeight(date, w))
    setWeight('')
  }

  function removeEntry(d: string) {
    if (!confirm('למחוק מדידת משקל ליום הזה?')) return
    deleteWeight(d)
  }

  const last10 = [...weights].reverse().slice(0, 10)

  return (
    <>
      <div className="card">
        <h2>👤 פרופיל (נשאל רק לפי הצורך)</h2>
        <div className="muted">נדרש גובה כדי לחשב BMI. גיל אופציונלי.</div>

        <div className="row" style={{ marginTop: 10 }}>
          <div>
            <label className="small">גובה (ס״מ)</label>
            <input inputMode="numeric" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="לדוגמה: 180" />
          </div>
          <div>
            <label className="small">גיל (אופציונלי)</label>
            <input inputMode="numeric" value={age} onChange={e => setAge(e.target.value)} placeholder="לדוגמה: 23" />
          </div>
        </div>

        <div className="row" style={{ marginTop: 10 }}>
          <button className="primary" onClick={saveProfileOnly}>שמור פרופיל</button>
        </div>
      </div>

      <div className="card">
        <h2>⚖️ הוספת משקל יומי</h2>

        <div className="row">
          <div style={{ minWidth: 220 }}>
            <label className="small">תאריך</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          <div style={{ flex: '1 1 320px' }}>
            <label className="small">משקל (ק״ג)</label>
            <input inputMode="decimal" value={weight} onChange={e => setWeight(e.target.value)} placeholder={todays ? `נוכחי ליום זה: ${todays.weight}` : 'לדוגמה: 86.2'} />
          </div>
        </div>

        <div className="row" style={{ marginTop: 10 }}>
          <button className="primary" onClick={saveEntry}>שמור משקל</button>
          {todays && <button className="danger" onClick={() => removeEntry(todays.date)}>מחק מדידה ליום</button>}
        </div>

        <div style={{ marginTop: 10 }}>
          {computed ? (
            <>
              <span className="badge">BMI: <b>{computed.bmi}</b></span>{' '}
              <span className="badge">
                קטגוריה: <b>{computed.cat.label}</b>
              </span>
            </>
          ) : (
            <div className="muted">כדי לראות BMI, הזן גובה + משקל.</div>
          )}
        </div>
      </div>

      <div className="card">
        <h2>🗂 מדידות אחרונות</h2>
        {last10.length === 0 ? (
          <div className="muted">עדיין אין מדידות.</div>
        ) : (
          <ul className="list">
            {last10.map(w => (
              <li key={w.id}>
                <div className="left">
                  <div className="badge">{w.date}</div>
                  <div><b>{w.weight}</b> ק״ג</div>
                </div>
                <button className="danger" onClick={() => removeEntry(w.date)}>מחק</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
