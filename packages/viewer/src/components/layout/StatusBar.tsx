'use client'

interface StatusBarProps {
  totalPages: number
  totalWords: number
  readingMinutes: number
  editCount: number
  commentCount: number
}

function formatNumber(n: number): string {
  return n.toLocaleString()
}

export function StatusBar({
  totalPages,
  totalWords,
  readingMinutes,
  editCount,
  commentCount,
}: StatusBarProps) {
  const items = [
    `${formatNumber(totalPages)} page${totalPages !== 1 ? 's' : ''}`,
    `${formatNumber(totalWords)} words`,
    `~${formatNumber(readingMinutes)} min read`,
    `Edits: ${formatNumber(editCount)}`,
    `Comments: ${formatNumber(commentCount)}`,
  ]

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-synoptic-surface border-t border-synoptic-border px-4 py-1.5 z-40">
      <div className="flex items-center gap-1 text-sm text-synoptic-text-muted">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <span className="text-synoptic-border select-none">|</span>}
            <span>{item}</span>
          </span>
        ))}
      </div>
    </footer>
  )
}
