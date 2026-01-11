import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { useMemo } from 'react'
import { getAllEvents, getAllWeights } from '../storage'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
)

function startOfWeek(date: Date) {
  const d = new Date(date)
  const day = d.getDay() || 7
  d.setDate(d.getDate() - day + 1)
  d.setHours(0, 0, 0, 0)
  return d
}

export default function StatsPage() {
  const events = getAllEvents()
  const weights = getAllWeights()

  /* ---------- סטטיסטיקה שבועית לפי משימה ---------- */
  const weeklyTaskStats = useMemo(() => {
    const startWeek = startOfWeek(new Date())
    const map: Record<string, { done: number; notDone: number }> = {}

    events.forEach(e => {
      const d = new Date(e.start)
      if (d < startWeek) return

      if (!map[e.title]) map[e.title] = { done: 0, notDone: 0 }
      if (e.completed) map[e.title].done++
      else map[e.title].notDone++
    })

    return map
  }, [events])

  const taskLabels = Object.keys(weeklyTaskStats)

  const tasksBarData = {
    labels: taskLabels,
    datasets: [
      {
        label: 'בוצע',
        data: taskLabels.map(t => weeklyTaskStats[t].done),
        backgroundColor: '#4caf50'
      },
      {
        label: 'לא בוצע',
        data: taskLabels.map(t => weeklyTaskStats[t].notDone),
        backgroundColor: '#f44336'
      }
    ]
  }

  /* ---------- גרף משקל ---------- */
  const weightLineData = {
    labels: weights.map(w => w.date),
    datasets: [
      {
        label: 'משקל',
        data: weights.map(w => w.weight),
        borderColor: '#2196f3',
        backgroundColor: '#2196f3',
        tension: 0.3
      }
    ]
  }

  const weightTrend =
    weights.length >= 2
      ? weights[weights.length - 1].weight -
        weights[0].weight
      : 0

  return (
    <div className="card">
      <h2>📊 סטטיסטיקה</h2>

      {/* ---------- משימות ---------- */}
      <h3>📆 ביצוע משימות השבוע</h3>

      {taskLabels.length === 0 ? (
        <div style={{ opacity: 0.7 }}>אין נתונים לשבוע זה</div>
      ) : (
        <Bar data={tasksBarData} />
      )}

      <hr />

      {/* ---------- משקל ---------- */}
      <h3>⚖️ מגמת משקל</h3>

      {weights.length < 2 ? (
        <div style={{ opacity: 0.7 }}>
          אין מספיק נתוני משקל להצגת מגמה
        </div>
      ) : (
        <>
          <Line data={weightLineData} />
          <div style={{ marginTop: 8 }}>
            מגמה:{' '}
            {weightTrend < 0 && '📉 ירידה'}
            {weightTrend > 0 && '📈 עלייה'}
            {weightTrend === 0 && '➖ ללא שינוי'}
            {' '}
            ({weightTrend > 0 ? '+' : ''}
            {weightTrend.toFixed(1)} ק״ג)
          </div>
        </>
      )}
    </div>
  )
}
