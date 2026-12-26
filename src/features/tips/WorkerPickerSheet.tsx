import Sheet from '../../components/ui/Sheet'
import UserAvatar from '../../components/ui/UserAvatar'
import type { Worker } from '../workers/workersApi'

type WorkerPickerSheetProps = {
  open: boolean
  workers: Worker[]
  onClose: () => void
  onPick: (worker: Worker) => void
}

/** "עובד שלא מופיע ברשימה": active workers the schedule marks as not working on this day. */
export default function WorkerPickerSheet({ open, workers, onClose, onPick }: WorkerPickerSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="בחירת עובד">
      <ul className="flex flex-col gap-2">
        {workers.map((worker) => (
          <li key={worker.id}>
            <button
              type="button"
              onClick={() => onPick(worker)}
              className="flex min-h-13 w-full items-center gap-3 rounded-lg border border-divider px-3 font-body text-base font-bold hover:bg-cream focus-visible:outline-2 focus-visible:outline-brand-green"
            >
              <UserAvatar name={worker.display_name} />
              {worker.display_name}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
