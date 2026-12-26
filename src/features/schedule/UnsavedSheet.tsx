import Button from '../../components/ui/Button'
import Sheet from '../../components/ui/Sheet'

type UnsavedSheetProps = {
  open: boolean
  isSaving: boolean
  onSave: () => void
  onDiscard: () => void
  onCancel: () => void
}

/** Shown when leaving a day that has unsaved changes. */
export default function UnsavedSheet({ open, isSaving, onSave, onDiscard, onCancel }: UnsavedSheetProps) {
  return (
    <Sheet open={open} onClose={onCancel} title="יש שינויים שלא נשמרו">
      <p className="text-base text-muted">לעבור בלי לשמור?</p>
      <Button onClick={onSave} disabled={isSaving}>
        {isSaving ? 'שומר…' : 'לשמור ולעבור'}
      </Button>
      <Button variant="neutral" onClick={onDiscard} disabled={isSaving}>
        לעבור בלי לשמור
      </Button>
      <Button variant="neutral" onClick={onCancel} disabled={isSaving}>
        ביטול
      </Button>
    </Sheet>
  )
}
