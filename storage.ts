import { uid } from './utils/date'

export type Task = {
  id: string
  title: string
  done: boolean
  date: string // YYYY-MM-DD
  category: string
  createdAt: number
}

export type CalEvent = {
  id: string
  title: string
  start: string // ISO datetime
  end?: string // ISO datetime
  notes?: string
  completed?: boolean   // ⭐ חדש
  createdAt: number
}

export type WeightEntry = {
  id: string
  date: string // YYYY-MM-DD
  weight: number
  createdAt: number
}

export type Profile = {
  heightCm?: number
  age?: number
}

const K_TASKS = 'do_tasks_v1'
const K_EVENTS = 'do_events_v1'
const K_WEIGHTS = 'do_weights_v1'
const K_PROFILE = 'do_profile_v1'

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function saveJSON(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

/* Tasks */
export function getAllTasks(): Task[] {
  return loadJSON<Task[]>(K_TASKS, [])
}

export function upsertTask(task: Task) {
  const all = getAllTasks()
  const i = all.findIndex(t => t.id === task.id)
  if (i >= 0) all[i] = task
  else all.push(task)
  saveJSON(K_TASKS, all)
}

export function deleteTask(id: string) {
  saveJSON(K_TASKS, getAllTasks().filter(t => t.id !== id))
}

export function createTask(data: { title: string; date: string; category: string }): Task {
  return {
    id: uid('task'),
    title: data.title,
    done: false,
    date: data.date,
    category: data.category || 'כללי',
    createdAt: Date.now()
  }
}

/* Events */
export function getAllEvents(): CalEvent[] {
  return loadJSON<CalEvent[]>(K_EVENTS, [])
}

export function upsertEvent(ev: CalEvent) {
  const all = getAllEvents()
  const i = all.findIndex(e => e.id === ev.id)
  if (i >= 0) all[i] = ev
  else all.push(ev)
  saveJSON(K_EVENTS, all)
}

export function deleteEvent(id: string) {
  saveJSON(K_EVENTS, getAllEvents().filter(e => e.id !== id))
}

export function createEvent(data: { title: string; start: string; end?: string; notes?: string }): CalEvent {
  const ev: CalEvent = {
    id: uid('event'),
    title: data.title,
    start: data.start,
    end: data.end || undefined,
    notes: data.notes || '',
    createdAt: Date.now()
  }

  upsertEvent(ev) // ⭐️ זה מה שהיה חסר
  return ev
}


/* Weights */
export function getAllWeights(): WeightEntry[] {
  const all = loadJSON<WeightEntry[]>(K_WEIGHTS, [])
  return all.sort((a, b) => a.date.localeCompare(b.date))
}

export function upsertWeight(entry: WeightEntry) {
  const all = getAllWeights()
  const i = all.findIndex(w => w.date === entry.date) // 1 entry per day
  if (i >= 0) all[i] = entry
  else all.push(entry)
  saveJSON(K_WEIGHTS, all)
}

export function deleteWeight(date: string) {
  saveJSON(K_WEIGHTS, getAllWeights().filter(w => w.date !== date))
}

export function createWeight(date: string, weight: number): WeightEntry {
  return { id: uid('w'), date, weight, createdAt: Date.now() }
}

/* Profile */
export function getProfile(): Profile {
  return loadJSON<Profile>(K_PROFILE, {})
}

export function saveProfile(p: Profile) {
  saveJSON(K_PROFILE, p)
}

/* Backup */
export type BackupBlob = {
  version: 1
  tasks: Task[]
  events: CalEvent[]
  weights: WeightEntry[]
  profile: Profile
  exportedAt: number
}

export function exportAll(): BackupBlob {
  return {
    version: 1,
    tasks: getAllTasks(),
    events: getAllEvents(),
    weights: getAllWeights(),
    profile: getProfile(),
    exportedAt: Date.now()
  }
}

export function importAll(blob: BackupBlob) {
  if (!blob || blob.version !== 1) throw new Error('Invalid backup format')
  saveJSON(K_TASKS, blob.tasks || [])
  saveJSON(K_EVENTS, blob.events || [])
  saveJSON(K_WEIGHTS, blob.weights || [])
  saveJSON(K_PROFILE, blob.profile || {})
}
