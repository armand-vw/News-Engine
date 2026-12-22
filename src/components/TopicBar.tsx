import type { TopicId } from '../../shared/config.ts'
import type { Meta } from '../../shared/schema.ts'

interface TopicBarProps {
  meta: Meta
  active: 'all' | TopicId
  onChange: (topic: 'all' | TopicId) => void
}

export function TopicBar({ meta, active, onChange }: TopicBarProps) {
  const items: { id: 'all' | TopicId; label: string }[] = [
    { id: 'all', label: 'All' },
    ...meta.topics.map((topic) => ({ id: topic.id as 'all' | TopicId, label: topic.label })),
  ]

  return (
    <nav aria-label="Filter stories by topic" className="border-y border-line/80 py-3.5">
      <div className="container-page">
        <div className="hide-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1">
          {items.map((item) => {
            const isActive = item.id === active
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(item.id)}
                className={`h-9 shrink-0 rounded-full border px-4 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'border-ink bg-ink text-cream'
                    : 'border-transparent text-ink-soft hover:border-line hover:bg-surface'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
