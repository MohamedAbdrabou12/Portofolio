import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

const queryClient = new QueryClient()

interface Health {
  status: string
  version: string
  database: string
}

function Status() {
  const { data, isError, isPending } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => api.get<Health>('/health', signal),
  })
  if (isPending) return <p>Checking API…</p>
  if (isError) return <p>API unreachable</p>
  return (
    <p>
      API {data.status} · v{data.version} · db {data.database}
    </p>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <main>
        <h1>MOHAMED.AI</h1>
        <Status />
      </main>
    </QueryClientProvider>
  )
}
