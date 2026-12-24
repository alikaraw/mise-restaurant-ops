import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  subtitle?: string
  /** Buttons for this page, e.g. "הוספת עובד". Shown at the end of the row. */
  actions?: ReactNode
}

/** The title row at the top of every page inside AppLayout. Also sets the browser tab title. */
export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    // flex-wrap: on a narrow screen the actions drop below the title instead of squeezing it
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <title>{`${title} – Mise`}</title>

      <div className="min-w-0">
        <h1 className="font-heading text-[26px] leading-tight font-bold text-brand-red lg:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted lg:text-base">{subtitle}</p>}
      </div>

      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
