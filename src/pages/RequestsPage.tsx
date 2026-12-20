import PageHeader from '../components/ui/PageHeader'

// Temporary: where the warehouse role lands. The real requests list comes later.
export default function RequestsPage() {
  return (
    <>
      <PageHeader title="בקשות מהמחסן" />
      <div className="flex min-h-60 items-center justify-center rounded-2xl border-2 border-dashed border-border text-lg text-muted">
        רשימת הבקשות – בקרוב
      </div>
    </>
  )
}
