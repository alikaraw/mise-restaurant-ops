import { formatAgorot } from '../../lib/money'
import type { CurrentPay, PayType } from './workersApi'

// Small pieces shown both in the desktop table and the mobile cards.

const pill = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold'

export function StatusPill({ active, small = false }: { active: boolean; small?: boolean }) {
  return (
    <span
      className={`${pill} ${small ? 'text-[13px]' : 'text-sm'} ${
        active ? 'bg-success-bg text-success' : 'bg-inactive-bg text-muted'
      }`}
    >
      <span aria-hidden className="size-[7px] rounded-full bg-current" />
      {active ? 'פעיל' : 'לא פעיל'}
    </span>
  )
}

const payTypeStyles: Record<PayType, { label: string; className: string }> = {
  daily: { label: 'יומי', className: 'bg-cream text-ink' },
  global: { label: 'גלובלי', className: 'bg-warning-bg text-warning' },
}

export function PayTypePill({ payType }: { payType: PayType }) {
  const { label, className } = payTypeStyles[payType]
  return <span className={`${pill} text-sm ${className}`}>{label}</span>
}

/** "₪450 ליום" / "₪9,000 לחודש" */
export function PayAmount({ pay }: { pay: CurrentPay }) {
  return (
    <span className="whitespace-nowrap">
      <span dir="ltr" className="font-bold">
        {formatAgorot(pay.amount_agorot)}
      </span>{' '}
      <span className="text-sm text-muted">{pay.pay_type === 'daily' ? 'ליום' : 'לחודש'}</span>
    </span>
  )
}
