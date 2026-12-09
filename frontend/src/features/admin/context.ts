import { createContext, use } from 'react'
import type { AdminApi, Session } from './api'

export interface AdminContextValue {
  api: AdminApi
  session: Session
}

export const AdminContext = createContext<AdminContextValue | null>(null)

export function useAdmin(): AdminContextValue {
  const ctx = use(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used inside <AdminApp>')
  return ctx
}
