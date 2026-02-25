'use client'

import { useState, useEffect, useRef } from 'react'
import type { RelationshipEdge } from '@/lib/types'
import { EDGE_TYPE_COLORS } from '@/lib/types'

const EDGE_TYPES: { value: RelationshipEdge['type']; label: string }[] = [
  { value: 'prerequisite', label: 'Prerequisite' },
  { value: 'supports', label: 'Supports' },
  { value: 'contradicts', label: 'Contradicts' },
  { value: 'extends', label: 'Extends' },
  { value: 'references', label: 'References' },
]

interface EdgeCreatorModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (type: RelationshipEdge['type'], label: string) => void
}

export default function EdgeCreatorModal({
  isOpen,
  onClose,
  onSubmit,
}: EdgeCreatorModalProps) {
  const [selectedType, setSelectedType] = useState<RelationshipEdge['type']>('supports')
  const [label, setLabel] = useState('')
  const overlayRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reset form and focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedType('supports')
      setLabel('')
      // Slight delay for DOM to render
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKey)
    }
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = label.trim()
    if (!trimmed) return
    onSubmit(selectedType, trimmed)
    onClose()
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-synoptic-surface border border-synoptic-border rounded-xl p-6 w-96 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-synoptic-text mb-4">Add Relationship</h2>

        {/* Type selector */}
        <label className="block text-sm text-synoptic-text-muted mb-1.5">Type</label>
        <div className="relative mb-4">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as RelationshipEdge['type'])}
            className="w-full appearance-none bg-synoptic-surface2 border border-synoptic-border
                       rounded-lg px-3 py-2 pl-8 text-sm text-synoptic-text outline-none
                       focus:border-synoptic-accent transition-colors cursor-pointer"
          >
            {EDGE_TYPES.map(({ value, label: typeLabel }) => (
              <option key={value} value={value}>
                {typeLabel}
              </option>
            ))}
          </select>
          {/* Color dot positioned inside the select */}
          <span
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full pointer-events-none"
            style={{ backgroundColor: EDGE_TYPE_COLORS[selectedType] }}
          />
          {/* Chevron */}
          <svg
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-synoptic-text-muted pointer-events-none"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Type color legend */}
        <div className="flex flex-wrap gap-2 mb-4">
          {EDGE_TYPES.map(({ value, label: typeLabel }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedType(value)}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs
                         border transition-colors ${
                           selectedType === value
                             ? 'border-synoptic-text/30 bg-synoptic-surface2'
                             : 'border-transparent hover:bg-synoptic-surface2/50'
                         }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: EDGE_TYPE_COLORS[value] }}
              />
              <span className="text-synoptic-text-muted">{typeLabel}</span>
            </button>
          ))}
        </div>

        {/* Label input */}
        <label className="block text-sm text-synoptic-text-muted mb-1.5">Description</label>
        <input
          ref={inputRef}
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. Section A builds on Section B"
          className="w-full bg-synoptic-surface2 border border-synoptic-border rounded-lg
                     px-3 py-2 text-sm text-synoptic-text placeholder:text-synoptic-text-muted
                     outline-none focus:border-synoptic-accent transition-colors mb-5"
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-synoptic-text-muted hover:text-synoptic-text
                       hover:bg-synoptic-surface2 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!label.trim()}
            className="px-4 py-2 text-sm font-medium rounded-lg transition-colors
                       bg-synoptic-accent text-white hover:bg-synoptic-accent/80
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </form>
    </div>
  )
}
