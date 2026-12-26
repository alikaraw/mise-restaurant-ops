import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Shown instead of the worker buttons when the restaurant is closed on the chosen day. */
export default function ClosedDayNotice() {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-2 rounded-2xl border border-divider bg-surface p-6 text-center">
      <Lock size={40} strokeWidth={1.5} className="text-muted" aria-hidden />
      <p className="font-heading text-xl font-bold">המסעדה סגורה ביום הזה</p>
      <p className="max-w-[420px] text-[15px] text-muted">
        אי אפשר להוסיף טיפים ליום סגור. אם עבדתם ביום הזה, פותחים אותו קודם בלוח העבודה.
      </p>
      <Link
        to="/schedule"
        className="flex min-h-11 items-center font-semibold text-brand-red hover:text-brand-red-hover hover:underline"
      >
        ללוח העבודה
      </Link>
    </div>
  )
}
