import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../features/auth/AuthProvider'

// Temporary: the real Home (month overview) comes after the other modules exist.
export default function HomePage() {
  const { profile } = useAuth()

  return (
    <>
      <PageHeader title="בית" subtitle={`שלום, ${profile?.full_name || profile?.username}`} />
      <div className="flex min-h-60 items-center justify-center rounded-2xl border-2 border-dashed border-border text-lg text-muted">
        סיכום החודש – בקרוב
      </div>
    </>
  )
}
