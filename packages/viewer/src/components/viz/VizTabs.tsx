'use client'

import type { TabId } from '@/lib/types'

interface VizTabsProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  children: React.ReactNode
}

const TABS: { id: TabId; emoji: string; label: string }[] = [
  { id: 'structure', emoji: '\uD83C\uDF33', label: 'Structure' },
  { id: 'heatmap', emoji: '\uD83D\uDDFA\uFE0F', label: 'Heatmap' },
  { id: 'citations', emoji: '\uD83D\uDCCE', label: 'Citations' },
  { id: 'relationships', emoji: '\uD83D\uDD17', label: 'Relationships' },
  { id: 'summary', emoji: '\uD83D\uDCDD', label: 'Summary' },
]

export function VizTabs({ activeTab, onTabChange, children }: VizTabsProps) {
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Tab bar */}
      <div
        className="flex items-center gap-1 px-2 py-1.5 border-b border-synoptic-border overflow-x-auto shrink-0"
        role="tablist"
      >
        {TABS.map(({ id, emoji, label }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                         whitespace-nowrap transition-colors shrink-0 ${
                           isActive
                             ? 'bg-synoptic-accent-dim text-white'
                             : 'text-synoptic-text-muted hover:bg-synoptic-surface2'
                         }`}
            >
              <span className="text-base leading-none">{emoji}</span>
              {label}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-auto" role="tabpanel">
        {children}
      </div>
    </div>
  )
}
