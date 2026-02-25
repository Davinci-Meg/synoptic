'use client'

import { useState, useRef, useEffect } from 'react'

interface HeaderProps {
  title: string
  onExport: (type: 'png' | 'pdf' | 'json') => void
  onSettings: () => void
}

export function Header({ title, onExport, onSettings }: HeaderProps) {
  const [exportOpen, setExportOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExportOpen(false)
      }
    }
    if (exportOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [exportOpen])

  const exportOptions: { type: 'png' | 'pdf' | 'json'; label: string }[] = [
    { type: 'png', label: 'Export as PNG' },
    { type: 'pdf', label: 'Export as PDF' },
    { type: 'json', label: 'Export as JSON' },
  ]

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-synoptic-surface border border-synoptic-border rounded-xl">
      {/* Left: Logo + Document Title */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-synoptic-accent text-xl leading-none select-none">&loz;</span>
          <span className="text-synoptic-accent font-semibold text-lg tracking-tight">
            Synoptic
          </span>
        </div>
        <span className="text-synoptic-border select-none">/</span>
        <span className="text-synoptic-text truncate text-sm" title={title}>
          {title}
        </span>
      </div>

      {/* Right: Export + Settings */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Export dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setExportOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-synoptic-text-muted
                       hover:bg-synoptic-surface2 rounded-lg transition-colors"
            aria-haspopup="true"
            aria-expanded={exportOpen}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            Export
            <svg
              className={`w-3 h-3 transition-transform ${exportOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {exportOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-44 bg-synoptic-surface2 border border-synoptic-border
                          rounded-lg shadow-lg py-1 z-50"
            >
              {exportOptions.map(({ type, label }) => (
                <button
                  key={type}
                  onClick={() => {
                    onExport(type)
                    setExportOpen(false)
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-synoptic-text
                             hover:bg-synoptic-accent-dim hover:text-white transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Settings button */}
        <button
          onClick={onSettings}
          className="p-1.5 text-synoptic-text-muted hover:bg-synoptic-surface2
                     rounded-lg transition-colors"
          aria-label="Settings"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}
