import {
  CalendarDays,
  ChartColumn,
  ClipboardList,
  CreditCard,
  FileText,
  History,
  House,
  Inbox,
  NotebookText,
  Package,
  Sandwich,
  ShieldCheck,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Area } from '../../lib/access'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  /** Who may see this item: checked with canAccess() from access.ts */
  area: Area
}

export type NavGroup = {
  /** Small title above the group. The first group has none. */
  label?: string
  items: NavItem[]
}

// The sidebar, top to bottom. Settings and sign-out live in the sidebar's bottom block, not here.
export const navGroups: NavGroup[] = [
  {
    items: [{ label: 'בית', to: '/', icon: House, area: 'home' }],
  },
  {
    label: 'צוות',
    items: [
      { label: 'עובדים', to: '/workers', icon: Users, area: 'workers' },
      { label: 'לוח עבודה', to: '/schedule', icon: CalendarDays, area: 'schedule' },
      { label: 'טיפים', to: '/tips', icon: CreditCard, area: 'tips' },
    ],
  },
  {
    label: 'מכירות',
    items: [
      { label: 'דוחות', to: '/reports', icon: ChartColumn, area: 'reports' },
      { label: 'תפריט ומחירים', to: '/menu', icon: NotebookText, area: 'menu' },
    ],
  },
  {
    label: 'מלאי',
    items: [
      { label: 'מחסן', to: '/inventory', icon: Package, area: 'inventory' },
      { label: 'ספקים', to: '/suppliers', icon: Truck, area: 'suppliers' },
      { label: 'הזמנות', to: '/orders', icon: ClipboardList, area: 'orders' },
      { label: 'בקשות מהמחסן', to: '/requests', icon: Inbox, area: 'requests' },
      { label: 'פיתות', to: '/pitas', icon: Sandwich, area: 'pitas' },
    ],
  },
  {
    label: 'ניהול',
    items: [
      { label: 'רואה חשבון', to: '/accountant', icon: FileText, area: 'accountant' },
      { label: 'משתמשים', to: '/users', icon: ShieldCheck, area: 'users' },
      { label: 'יומן שינויים', to: '/logs', icon: History, area: 'logs' },
    ],
  },
]
