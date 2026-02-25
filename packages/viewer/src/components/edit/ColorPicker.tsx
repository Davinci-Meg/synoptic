'use client'

import { useState, useRef, useEffect } from 'react'

const COLOR_PRESETS = [
  { name: 'Blue', hex: '#6c8cff' },
  { name: 'Green', hex: '#4ade80' },
  { name: 'Orange', hex: '#fb923c' },
  { name: 'Purple', hex: '#a78bfa' },
  { name: 'Red', hex: '#f87171' },
] as const

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* Trigger: current color circle */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-center rounded-full p-0.5
                   hover:ring-2 hover:ring-synoptic-border transition-shadow"
        aria-label="Pick section color"
      >
        <span
          className="block w-3 h-3 rounded-full ring-1 ring-white/20"
          style={{ backgroundColor: value }}
        />
      </button>

      {/* Popover */}
      {open && (
        <div
          className="absolute left-0 top-full mt-1 bg-synoptic-surface border border-synoptic-border
                     rounded-lg p-2 shadow-lg z-50 flex items-center gap-2"
        >
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              onClick={() => {
                onChange(preset.hex)
                setOpen(false)
              }}
              className={`w-5 h-5 rounded-full transition-transform hover:scale-125 ring-1 ${
                value === preset.hex
                  ? 'ring-2 ring-synoptic-text scale-110'
                  : 'ring-white/20'
              }`}
              style={{ backgroundColor: preset.hex }}
              aria-label={preset.name}
              title={preset.name}
            />
          ))}
        </div>
      )}
    </div>
  )
}
