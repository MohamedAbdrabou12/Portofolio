import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export interface Health {
  status: 'ok' | 'degraded'
  version: string
  environment: string
  database: 'ok' | 'unavailable'
  time: string
}

export function useApiHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => api.get<Health>('/health', signal),
    staleTime: 60_000,
    retry: 1,
  })
}
