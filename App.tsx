import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import TasksPage from './pages/TasksPage'
import CalendarPage from './pages/CalendarPage'
import StatsPage from './pages/StatsPage'
import WeightPage from './pages/WeightPage'
import BackupPage from './pages/BackupPage'
import { getProfile } from './storage'
import './styles.css'

function Tab({ to, children, end }: { to: string; children: React.ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
    >
      {children}
    </NavLink>
  )
}

export default function App() {
  const p = getProfile()
  const profileHint =
    p?.heightCm ? `גובה ${p.heightCm} ס"מ${p.age ? ` · גיל ${p.age}` : ''}` : 'השלם פרופיל במסך משקל'

  return (
    <BrowserRouter>
      <div className="app">
        <header className="topbar">
          <div className="brand">
            Daily Organizer <small className="muted">{profileHint}</small>
          </div>

          <nav className="tabs">
            <Tab to="/" end>היום</Tab>
            <Tab to="/calendar">לוח שנה</Tab>
            <Tab to="/stats">סטטיסטיקה</Tab>
            <Tab to="/weight">משקל + BMI</Tab>
            <Tab to="/backup">גיבוי</Tab>
          </nav>
        </header>

        <main className="content">
          <Routes>
            <Route path="/" element={<TasksPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/weight" element={<WeightPage />} />
            <Route path="/backup" element={<BackupPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
