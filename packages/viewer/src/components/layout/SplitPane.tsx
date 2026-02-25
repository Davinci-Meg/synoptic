'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface SplitPaneProps {
  left: React.ReactNode
  right: React.ReactNode
}

const MIN_WIDTH_PX = 280
const DEFAULT_SPLIT = 40

export function SplitPane({ left, right }: SplitPaneProps) {
  const [splitPercent, setSplitPercent] = useState(DEFAULT_SPLIT)
  const [isDragging, setIsDragging] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'left' | 'right'>('left')
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const containerWidth = rect.width
      const offsetX = e.clientX - rect.left

      // Calculate min/max percent from MIN_WIDTH_PX
      const minPercent = (MIN_WIDTH_PX / containerWidth) * 100
      const maxPercent = 100 - minPercent

      const newPercent = Math.min(maxPercent, Math.max(minPercent, (offsetX / containerWidth) * 100))
      setSplitPercent(newPercent)
    },
    [isDragging]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      // Prevent text selection while dragging
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'col-resize'
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Mobile toggle - visible below md breakpoint */}
      <div className="flex xl:hidden border-b border-synoptic-border">
        <button
          onClick={() => setMobilePanel('left')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            mobilePanel === 'left'
              ? 'bg-synoptic-accent-dim text-white'
              : 'text-synoptic-text-muted hover:bg-synoptic-surface2'
          }`}
        >
          PDF
        </button>
        <button
          onClick={() => setMobilePanel('right')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            mobilePanel === 'right'
              ? 'bg-synoptic-accent-dim text-white'
              : 'text-synoptic-text-muted hover:bg-synoptic-surface2'
          }`}
        >
          Visualization
        </button>
      </div>

      {/* Mobile: single panel */}
      <div className="flex-1 min-h-0 xl:hidden">
        {mobilePanel === 'left' ? (
          <div className="h-full overflow-auto">{left}</div>
        ) : (
          <div className="h-full overflow-auto">{right}</div>
        )}
      </div>

      {/* Desktop: side-by-side with draggable divider */}
      <div
        ref={containerRef}
        className="hidden xl:flex flex-1 min-h-0"
      >
        {/* Left panel */}
        <div
          className="min-h-0 overflow-auto"
          style={{ width: `${splitPercent}%` }}
        >
          {left}
        </div>

        {/* Draggable divider */}
        <div
          onMouseDown={handleMouseDown}
          className={`w-1 shrink-0 cursor-col-resize transition-colors ${
            isDragging
              ? 'bg-synoptic-accent'
              : 'bg-synoptic-border hover:bg-synoptic-accent-dim'
          }`}
          role="separator"
          aria-orientation="vertical"
          aria-valuenow={Math.round(splitPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
        />

        {/* Right panel */}
        <div
          className="min-h-0 overflow-auto"
          style={{ width: `${100 - splitPercent}%` }}
        >
          {right}
        </div>
      </div>
    </div>
  )
}
