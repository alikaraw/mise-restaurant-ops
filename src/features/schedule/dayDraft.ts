import { addDays, dayOfWeek, todayInIsrael } from '../../lib/dates'
import { agorotToInput, inputToAgorot } from '../../lib/money'
import type { Worker } from '../workers/workersApi'
import { statusLabels, statuses, type CreditTips, type Entry, type Status, type WeekData } from './scheduleApi'

/**
 * The "draft" is the day as it looks on screen, including changes that aren't saved yet.
 * Only calculations here: no React and no server.
 */

export type EntryDraft = {
  status: Status
  /** Exactly what was typed, in shekels. Kept even if the status changes, so changing it back restores it. */
  cash: string
  note: string
}

export type DayDraft = {
  isOpen: boolean
  note: string
  entries: Record<string, EntryDraft>
}

/** One line in the day table: the worker, what's typed, and the read-only credit tips. */
export type DayRow = { worker: Worker; entry: EntryDraft; credit: CreditTips }

const NO_CREDIT: CreditTips = { sum: 0, count: 0 }
const byName = (a: Worker, b: Worker) => a.display_name.localeCompare(b.display_name, 'he')

export function isOpenDay(week: WeekData, workDays: number[], day: string) {
  return week.days.get(day)?.is_open ?? workDays.includes(dayOfWeek(day))
}

/** Today, or the nearest work day before it. */
export function defaultDay(workDays: number[]) {
  let day = todayInIsrael()
  while (!workDays.includes(dayOfWeek(day))) day = addDays(day, -1)
  return day
}

/** Who gets a row: active workers, plus anyone (even inactive) who already has data on this day. */
export function workersOfDay(workers: Worker[], week: WeekData, day: string) {
  const isSaved = week.days.has(day)
  return workers
    .filter((worker) => {
      if (week.entries.get(day)?.has(worker.id) || week.credit.get(day)?.has(worker.id)) return true
      // Someone added to the system later shouldn't suddenly appear as "worked" on an old saved day.
      return worker.active && (!isSaved || worker.created_at.slice(0, 10) <= day)
    })
    .sort(byName)
}

/** The day as saved. Workers with nothing saved start as "עבד", so only exceptions need marking. */
export function buildDraft(workers: Worker[], week: WeekData, workDays: number[], day: string): DayDraft {
  const entries: DayDraft['entries'] = {}
  for (const worker of workersOfDay(workers, week, day)) {
    const saved = week.entries.get(day)?.get(worker.id)
    entries[worker.id] = {
      status: saved?.status ?? 'worked',
      cash: agorotToInput(saved?.cash_tips_agorot || null),
      note: saved?.note ?? '',
    }
  }
  return { isOpen: isOpenDay(week, workDays, day), note: week.days.get(day)?.note ?? '', entries }
}

export function buildRows(draft: DayDraft, workers: Worker[], week: WeekData, day: string): DayRow[] {
  return workers
    .filter((worker) => draft.entries[worker.id])
    .sort(byName)
    .map((worker) => ({
      worker,
      entry: draft.entries[worker.id],
      credit: week.credit.get(day)?.get(worker.id) ?? NO_CREDIT,
    }))
}

/** Cash in agorot. NaN = something that isn't an amount was typed. */
export function cashOf(entry: EntryDraft) {
  return entry.status === 'worked' ? (inputToAgorot(entry.cash) ?? 0) : 0
}

/** The draft as it would be saved. */
export function toEntries(draft: DayDraft): Entry[] {
  return Object.entries(draft.entries).map(([worker_id, entry]) => ({
    worker_id,
    status: entry.status,
    cash_tips_agorot: cashOf(entry),
    note: entry.note.trim(),
  }))
}

export const hasInvalidCash = (draft: DayDraft) =>
  draft.isOpen && Object.values(draft.entries).some((entry) => Number.isNaN(cashOf(entry)))

/** Compares what would be saved, so typing "50" over "50.0" doesn't count as a change. */
export function isSameDraft(a: DayDraft, b: DayDraft) {
  const key = (draft: DayDraft) => JSON.stringify([draft.isOpen, draft.note.trim(), toEntries(draft)])
  return key(a) === key(b)
}

/** The week's data after a successful save, so the strip updates without loading everything again. */
export function withSavedDay(week: WeekData, day: string, draft: DayDraft): WeekData {
  const days = new Map(week.days).set(day, { is_open: draft.isOpen, note: draft.note.trim() })
  if (!draft.isOpen) return { ...week, days }
  const dayEntries = new Map(toEntries(draft).map((entry) => [entry.worker_id, entry]))
  return { ...week, days, entries: new Map(week.entries).set(day, dayEntries) }
}

/** ["worked", "worked", "sick"] → "2 עבד · 1 מחלה" */
export function summarize(list: Status[]) {
  return statuses
    .map((status) => ({ status, count: list.filter((item) => item === status).length }))
    .filter(({ count }) => count > 0)
    .map(({ status, count }) => `${count} ${statusLabels[status]}`)
    .join(' · ')
}

/** Totals of the rows on screen. */
export function sumRows(rows: DayRow[]) {
  const cash = rows.reduce((sum, row) => sum + (cashOf(row.entry) || 0), 0) // || 0: ignore NaN while typing
  const credit = rows.reduce((sum, row) => sum + row.credit.sum, 0)
  return { cash, credit, total: cash + credit }
}

export type DaySummary = {
  isOpen: boolean
  isSaved: boolean
  absentCount: number
  /** Cash + credit */
  tips: number
  hasNote: boolean
}

/** One day for the week strip, from saved data only. */
export function summarizeDay(week: WeekData, workDays: number[], day: string): DaySummary {
  const isOpen = isOpenDay(week, workDays, day)
  const entries = isOpen ? [...(week.entries.get(day)?.values() ?? [])] : [] // closed days don't count
  const credit = [...(week.credit.get(day)?.values() ?? [])]
  return {
    isOpen,
    isSaved: week.days.has(day),
    absentCount: entries.filter((entry) => entry.status !== 'worked').length,
    tips:
      entries.reduce((sum, entry) => sum + entry.cash_tips_agorot, 0) + credit.reduce((sum, tips) => sum + tips.sum, 0),
    hasNote: Boolean(week.days.get(day)?.note) || entries.some((entry) => entry.note),
  }
}
