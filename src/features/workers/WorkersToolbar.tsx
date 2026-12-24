import SearchInput from '../../components/ui/SearchInput'
import SegmentedControl from '../../components/ui/SegmentedControl'

export type StatusFilter = 'active' | 'inactive' | 'all'

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'active', label: 'פעילים' },
  { value: 'inactive', label: 'לא פעילים' },
  { value: 'all', label: 'הכל' },
]

type WorkersToolbarProps = {
  search: string
  onSearchChange: (search: string) => void
  status: StatusFilter
  onStatusChange: (status: StatusFilter) => void
}

/** Search + status filter above the list. Only shows the values; WorkersPage keeps them. */
export default function WorkersToolbar({ search, onSearchChange, status, onStatusChange }: WorkersToolbarProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
      <div className="lg:max-w-[420px] lg:flex-[1_1_320px]">
        <SearchInput
          aria-label="חיפוש עובד"
          placeholder="חיפוש לפי שם, כינוי או ת״ז"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <SegmentedControl
        label="סינון לפי סטטוס"
        options={statusOptions}
        value={status}
        onChange={onStatusChange}
        className="w-full lg:w-fit"
      />
    </div>
  )
}
