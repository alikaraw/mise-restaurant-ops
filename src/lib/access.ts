import type { Role } from './auth'

/**
 * The ONE place that decides who may open what.
 * App.tsx (routes) and the sidebar both ask canAccess(), never `role === 'owner'` directly.
 * When we add more roles or real permissions later, only this file changes.
 */

/** A part of the app: usually one sidebar item and its pages. */
export type Area =
  | 'home'
  | 'staff'
  | 'wages'
  | 'schedule'
  | 'tips'
  | 'reports'
  | 'menu'
  | 'inventory'
  | 'suppliers'
  | 'orders'
  | 'requests'
  | 'pitas'
  | 'accountant'
  | 'users'
  | 'logs'
  | 'settings'

// Which roles may open each area. For now: the owner sees everything, the warehouse only requests.
const allowedRoles: Record<Area, Role[]> = {
  home: ['owner'],
  staff: ['owner'],
  wages: ['owner'], // pay: separate from staff, so a future manager role can see workers without pay
  schedule: ['owner'],
  tips: ['owner'],
  reports: ['owner'],
  menu: ['owner'],
  inventory: ['owner'],
  suppliers: ['owner'],
  orders: ['owner'],
  requests: ['owner', 'warehouse'],
  pitas: ['owner'],
  accountant: ['owner'],
  users: ['owner'],
  logs: ['owner'],
  settings: ['owner'],
}

export function canAccess(role: Role, area: Area) {
  return allowedRoles[area].includes(role)
}

/** Role names as shown to the user. */
export const roleLabels: Record<Role, string> = {
  owner: 'בעלים',
  warehouse: 'מחסנאי',
}
