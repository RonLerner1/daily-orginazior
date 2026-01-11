export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

// Week starts Sunday and ends Saturday (as you asked)
export function weekRangeSunSat(refISO: string): { from: string; to: string } {
  const d = new Date(refISO + 'T00:00:00')
  const day = d.getDay() // Sun=0..Sat=6
  const from = new Date(d)
  from.setDate(d.getDate() - day)
  const to = new Date(from)
  to.setDate(from.getDate() + 6)
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) }
}

export function isoBetween(iso: string, from: string, to: string): boolean {
  return iso >= from && iso <= to
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

export function bmiValue(weightKg: number, heightCm: number): number {
  const h = heightCm / 100
  return +(weightKg / (h * h)).toFixed(1)
}

export function bmiCategory(bmi: number): { label: string; tone: 'good' | 'warn' | 'bad' | 'info' } {
  if (bmi < 18.5) return { label: 'תת־משקל', tone: 'info' }
  if (bmi < 25) return { label: 'משקל תקין', tone: 'good' }
  if (bmi < 30) return { label: 'עודף משקל', tone: 'warn' }
  return { label: 'השמנה', tone: 'bad' }
}
