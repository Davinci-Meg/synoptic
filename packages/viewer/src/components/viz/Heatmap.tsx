'use client'

import { useState, useCallback, useRef } from 'react'
import type { PageStats, PageAnnotation } from '@/lib/types'

interface HeatmapProps {
  pages: PageStats[]
  onCellClick?: (page: number) => void
  annotations?: PageAnnotation[]
  onAddAnnotation?: (page: number, text: string) => void
}

function interpolateColor(density: number): string {
  const d = Math.max(0, Math.min(1, density))

  let r: number, g: number, b: number

  if (d <= 0.4) {
    // Blue range: #4a5a8f (74,90,143) to #6c8cff (108,140,255)
    const t = d / 0.4
    r = Math.round(74 + (108 - 74) * t)
    g = Math.round(90 + (140 - 90) * t)
    b = Math.round(143 + (255 - 143) * t)
  } else if (d <= 0.7) {
    // Blue to yellow: #6c8cff (108,140,255) to #facc15 (250,204,21)
    const t = (d - 0.4) / 0.3
    r = Math.round(108 + (250 - 108) * t)
    g = Math.round(140 + (204 - 140) * t)
    b = Math.round(255 + (21 - 255) * t)
  } else {
    // Yellow to red: #facc15 (250,204,21) to #f87171 (248,113,113)
    const t = (d - 0.7) / 0.3
    r = Math.round(250 + (248 - 250) * t)
    g = Math.round(204 + (113 - 204) * t)
    b = Math.round(21 + (113 - 21) * t)
  }

  return `rgb(${r}, ${g}, ${b})`
}

export function Heatmap({
  pages,
  onCellClick,
  annotations,
  onAddAnnotation,
}: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    page: PageStats
    x: number
    y: number
  } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const annotationMap = new Map<number, PageAnnotation>()
  annotations?.forEach((a) => annotationMap.set(a.pageNumber, a))

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent, page: PageStats) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        setTooltip({
          page,
          x: e.clientX - rect.left + 12,
          y: e.clientY - rect.top - 40,
        })
      }
    },
    []
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent, page: PageStats) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        setTooltip({
          page,
          x: e.clientX - rect.left + 12,
          y: e.clientY - rect.top - 40,
        })
      }
    },
    []
  )

  const handleMouseLeave = useCallback(() => {
    setTooltip(null)
  }, [])

  if (!pages || pages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-synoptic-text-muted text-sm">
        No page data available.
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative p-4">
      {/* Grid */}
      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
        }}
      >
        {pages.map((page) => {
          const hasAnnotation = annotationMap.has(page.page)
          return (
            <button
              key={page.page}
              className="relative rounded-lg border border-synoptic-border/50 flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:ring-1 hover:ring-synoptic-accent/50 transition-all text-xs"
              style={{
                aspectRatio: '0.71 / 1',
                backgroundColor: interpolateColor(page.density),
              }}
              onClick={() => onCellClick?.(page.page)}
              onMouseEnter={(e) => handleMouseEnter(e, page)}
              onMouseMove={(e) => handleMouseMove(e, page)}
              onMouseLeave={handleMouseLeave}
            >
              <span className="font-bold text-white/90 text-sm drop-shadow-sm">
                {page.page}
              </span>
              <div className="flex gap-1">
                {page.hasFigures && <span title="Has figures">&#x1F4C8;</span>}
                {page.hasTables && <span title="Has tables">&#x1F4CA;</span>}
              </div>
              {hasAnnotation && (
                <span className="absolute top-1 right-1 text-[10px]" title="Has annotation">
                  &#x1F4AC;
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute z-30 pointer-events-none bg-synoptic-surface border border-synoptic-border rounded-lg px-3 py-2 shadow-lg text-xs"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="font-semibold text-synoptic-text">
            Page {tooltip.page.page}
          </div>
          <div className="text-synoptic-text-muted mt-0.5">
            {tooltip.page.charCount.toLocaleString()} chars &middot;{' '}
            {tooltip.page.lineCount} lines
          </div>
          <div className="text-synoptic-text-muted">
            Density: {(tooltip.page.density * 100).toFixed(1)}%
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-2 mt-4 text-xs text-synoptic-text-muted">
        <span>Low</span>
        <div
          className="flex-1 h-3 rounded-full"
          style={{
            background:
              'linear-gradient(to right, #4a5a8f, #6c8cff, #facc15, #f87171)',
          }}
        />
        <span>High</span>
      </div>
    </div>
  )
}
