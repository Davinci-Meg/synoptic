'use client'

import { useState, useCallback, useMemo } from 'react'
import type { Reference, InTextCitation } from '@/lib/types'

interface CitationMapProps {
  references: Reference[]
  inTextCitations: InTextCitation[]
  onUpdateReference?: (id: string, updates: Partial<Reference>) => void
  onAddReference?: (ref: Reference) => void
  onDeleteReference?: (id: string) => void
  onCitationClick?: (page: number) => void
}

export function CitationMap({
  references,
  inTextCitations,
  onUpdateReference,
  onAddReference,
  onDeleteReference,
  onCitationClick,
}: CitationMapProps) {
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null)
  const [editTitleValue, setEditTitleValue] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newRef, setNewRef] = useState({ label: '', title: '', authors: '', year: '' })

  // Build citation counts and cited pages per reference
  const citationData = useMemo(() => {
    const map = new Map<string, { count: number; pages: number[] }>()
    references.forEach((r) => map.set(r.id, { count: 0, pages: [] }))
    inTextCitations.forEach((c) => {
      const entry = map.get(c.referenceId)
      if (entry) {
        entry.count++
        if (!entry.pages.includes(c.page)) {
          entry.pages.push(c.page)
        }
      }
    })
    // Sort pages
    map.forEach((v) => v.pages.sort((a, b) => a - b))
    return map
  }, [references, inTextCitations])

  const handleTitleDoubleClick = useCallback(
    (ref: Reference) => {
      setEditingTitleId(ref.id)
      setEditTitleValue(ref.title)
    },
    []
  )

  const handleTitleSave = useCallback(
    (id: string) => {
      setEditingTitleId(null)
      if (editTitleValue.trim()) {
        onUpdateReference?.(id, { title: editTitleValue.trim() })
      }
    },
    [editTitleValue, onUpdateReference]
  )

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent, id: string) => {
      if (e.key === 'Enter') {
        handleTitleSave(id)
      } else if (e.key === 'Escape') {
        setEditingTitleId(null)
      }
    },
    [handleTitleSave]
  )

  const handleAddSubmit = useCallback(() => {
    if (!newRef.label.trim() || !newRef.title.trim()) return
    onAddReference?.({
      id: `ref-${Date.now()}`,
      label: newRef.label.trim(),
      title: newRef.title.trim(),
      authors: newRef.authors.trim(),
      year: newRef.year ? parseInt(newRef.year, 10) : undefined,
    })
    setNewRef({ label: '', title: '', authors: '', year: '' })
    setShowAddForm(false)
  }, [newRef, onAddReference])

  if (!references || references.length === 0) {
    if (!showAddForm) {
      return (
        <div className="p-4">
          {onAddReference && (
            <button
              onClick={() => setShowAddForm(true)}
              className="mb-4 px-3 py-1.5 bg-synoptic-accent-dim text-sm text-synoptic-text rounded-lg hover:bg-synoptic-accent/30 transition-colors"
            >
              + Add Reference
            </button>
          )}
          <div className="flex items-center justify-center h-40 text-synoptic-text-muted text-sm">
            No citations detected.
          </div>
        </div>
      )
    }
  }

  return (
    <div className="p-4 space-y-3">
      {/* Add button / form */}
      {onAddReference && (
        <div>
          {showAddForm ? (
            <div className="bg-synoptic-surface2 border border-synoptic-border rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. [1])"
                  value={newRef.label}
                  onChange={(e) => setNewRef((p) => ({ ...p, label: e.target.value }))}
                  className="flex-1 bg-synoptic-surface border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text outline-none focus:border-synoptic-accent"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={newRef.year}
                  onChange={(e) => setNewRef((p) => ({ ...p, year: e.target.value }))}
                  className="w-20 bg-synoptic-surface border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text outline-none focus:border-synoptic-accent"
                />
              </div>
              <input
                type="text"
                placeholder="Title"
                value={newRef.title}
                onChange={(e) => setNewRef((p) => ({ ...p, title: e.target.value }))}
                className="w-full bg-synoptic-surface border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text outline-none focus:border-synoptic-accent"
              />
              <input
                type="text"
                placeholder="Authors"
                value={newRef.authors}
                onChange={(e) => setNewRef((p) => ({ ...p, authors: e.target.value }))}
                className="w-full bg-synoptic-surface border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text outline-none focus:border-synoptic-accent"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setNewRef({ label: '', title: '', authors: '', year: '' })
                  }}
                  className="px-3 py-1 text-sm text-synoptic-text-muted hover:text-synoptic-text transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSubmit}
                  className="px-3 py-1 bg-synoptic-accent-dim text-sm text-synoptic-text rounded hover:bg-synoptic-accent/30 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-3 py-1.5 bg-synoptic-accent-dim text-sm text-synoptic-text rounded-lg hover:bg-synoptic-accent/30 transition-colors"
            >
              + Add Reference
            </button>
          )}
        </div>
      )}

      {/* Reference cards */}
      {references.map((ref) => {
        const data = citationData.get(ref.id) ?? { count: 0, pages: [] }
        const isEditing = editingTitleId === ref.id

        return (
          <div
            key={ref.id}
            className="bg-synoptic-surface2 border border-synoptic-border rounded-lg p-3 group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                {/* Label + citation count */}
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-synoptic-accent font-bold text-sm shrink-0">
                    {ref.label}
                  </span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${
                      data.count >= 3
                        ? 'bg-synoptic-yellow/20 text-synoptic-yellow'
                        : 'bg-synoptic-surface text-synoptic-text-muted'
                    }`}
                  >
                    {data.count} citation{data.count !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Title */}
                {isEditing ? (
                  <input
                    type="text"
                    value={editTitleValue}
                    onChange={(e) => setEditTitleValue(e.target.value)}
                    onBlur={() => handleTitleSave(ref.id)}
                    onKeyDown={(e) => handleTitleKeyDown(e, ref.id)}
                    className="w-full bg-synoptic-surface border border-synoptic-border rounded px-1.5 py-0.5 text-sm text-synoptic-text outline-none focus:border-synoptic-accent"
                    autoFocus
                  />
                ) : (
                  <p
                    className="text-sm text-synoptic-text leading-snug cursor-pointer"
                    onDoubleClick={() => handleTitleDoubleClick(ref)}
                  >
                    {ref.title}
                  </p>
                )}

                {/* Authors + year */}
                <p className="text-xs text-synoptic-text-muted mt-1">
                  {ref.authors}
                  {ref.year ? ` (${ref.year})` : ''}
                </p>

                {/* Cited pages */}
                {data.pages.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {data.pages.map((pg) => (
                      <button
                        key={pg}
                        onClick={() => onCitationClick?.(pg)}
                        className="text-xs bg-synoptic-accent-dim/40 text-synoptic-text-muted px-1.5 py-0.5 rounded hover:bg-synoptic-accent-dim hover:text-synoptic-text transition-colors"
                      >
                        p.{pg}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Delete button */}
              {onDeleteReference && (
                <button
                  onClick={() => onDeleteReference(ref.id)}
                  className="opacity-0 group-hover:opacity-100 text-synoptic-text-muted hover:text-synoptic-red text-sm transition-all shrink-0 mt-0.5"
                  aria-label={`Delete reference ${ref.label}`}
                >
                  &#x2715;
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
