import PageHeader from '../components/ui/PageHeader'

type PlaceholderPageProps = {
  title: string
}

// One "coming soon" page for every sidebar item we haven't built yet. Each real page replaces it in App.tsx.
export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex min-h-60 items-center justify-center rounded-2xl border-2 border-dashed border-border text-lg text-muted">
        בקרוב
      </div>
    </>
  )
}
