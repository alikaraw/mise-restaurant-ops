import { useState } from 'react'
import Sheet from '../../components/ui/Sheet'
import { formatTime } from '../../lib/dates'
import type { Worker } from '../workers/workersApi'
import AmountKeypad from './AmountKeypad'
import { agorotToKeypad, keypadToAgorot } from './keypad'
import type { Tip } from './tipsApi'

/** Adding a tip to a worker, or editing one that exists. */
export type TipSheetMode = { kind: 'add'; worker: Worker } | { kind: 'edit'; worker: Worker; tip: Tip }

type TipSheetProps = {
  open: boolean
  mode: TipSheetMode | null
  onClose: () => void
  onAdd: (worker: Worker, amountAgorot: number) => void
  onSave: (tip: Tip, amountAgorot: number) => void
  onDelete: (tip: Tip) => void
}

/** The add/edit sheet. The page gives it a new `key` on every open, so the amount starts fresh. */
export default function TipSheet({ open, mode, onClose, onAdd, onSave, onDelete }: TipSheetProps) {
  const [value, setValue] = useState(mode?.kind === 'edit' ? agorotToKeypad(mode.tip.amount_agorot) : '')
  const amount = keypadToAgorot(value)
  const canSubmit = amount > 0

  if (!mode) return null

  const title =
    mode.kind === 'add'
      ? `טיפ ל${mode.worker.display_name}`
      : `עריכת טיפ · ${mode.worker.display_name} · ${formatTime(mode.tip.created_at)}`

  function submit() {
    if (!mode || !canSubmit) return
    if (mode.kind === 'add') onAdd(mode.worker, amount)
    else onSave(mode.tip, amount)
  }

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <AmountKeypad value={value} onChange={setValue} onSubmit={submit} listenToKeyboard={open} />

      <p className="hidden text-center text-[13px] text-muted lg:block">אפשר גם להקליד במקלדת ולאשר ב-Enter</p>

      <button
        type="button"
        onClick={submit}
        disabled={!canSubmit}
        className="min-h-14 rounded-[14px] bg-brand-red font-heading text-[19px] font-medium text-on-brand hover:bg-brand-red-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:cursor-not-allowed disabled:opacity-40"
      >
        {mode.kind === 'edit' ? 'שמירה' : canSubmit ? `הוספת ₪${value.replace(/\.$/, '')}` : 'הוספה'}
      </button>

      {mode.kind === 'edit' && (
        <button
          type="button"
          onClick={() => onDelete(mode.tip)} // no "are you sure?": the toast that follows has "ביטול"
          className="min-h-11 font-body text-[15px] font-semibold text-danger hover:underline"
        >
          מחיקת הטיפ
        </button>
      )}
    </Sheet>
  )
}
