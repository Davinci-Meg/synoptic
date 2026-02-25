'use client'

import { useState, useCallback } from 'react'

interface SummaryProps {
  overall: string
  keywords: string[]
  sectionSummaries: { id: string; title?: string; summary: string }[]
  onUpdateOverall?: (text: string) => void
  onAddKeyword?: (kw: string) => void
  onRemoveKeyword?: (kw: string) => void
  onUpdateSectionSummary?: (id: string, text: string) => void
}

export function Summary({
  overall,
  keywords,
  sectionSummaries,
  onUpdateOverall,
  onAddKeyword,
  onRemoveKeyword,
  onUpdateSectionSummary,
}: SummaryProps) {
  const [editingOverall, setEditingOverall] = useState(false)
  const [overallValue, setOverallValue] = useState(overall)
  const [newKeyword, setNewKeyword] = useState('')
  const [editingSummaryId, setEditingSummaryId] = useState<string | null>(null)
  const [summaryEditValue, setSummaryEditValue] = useState('')

  const handleOverallClick = useCallback(() => {
    if (!onUpdateOverall) return
    setEditingOverall(true)
    setOverallValue(overall)
  }, [overall, onUpdateOverall])

  const handleOverallSave = useCallback(() => {
    setEditingOverall(false)
    if (overallValue !== overall) {
      onUpdateOverall?.(overallValue)
    }
  }, [overallValue, overall, onUpdateOverall])

  const handleKeywordAdd = useCallback(() => {
    const kw = newKeyword.trim()
    if (kw && !keywords.includes(kw)) {
      onAddKeyword?.(kw)
    }
    setNewKeyword('')
  }, [newKeyword, keywords, onAddKeyword])

  const handleKeywordKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleKeywordAdd()
      }
    },
    [handleKeywordAdd]
  )

  const handleSectionSummaryClick = useCallback(
    (id: string, currentSummary: string) => {
      if (!onUpdateSectionSummary) return
      setEditingSummaryId(id)
      setSummaryEditValue(currentSummary)
    },
    [onUpdateSectionSummary]
  )

  const handleSectionSummarySave = useCallback(
    (id: string) => {
      setEditingSummaryId(null)
      onUpdateSectionSummary?.(id, summaryEditValue)
    },
    [summaryEditValue, onUpdateSectionSummary]
  )

  const isEmpty = !overall && keywords.length === 0 && sectionSummaries.length === 0

  if (isEmpty) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-synoptic-text-muted text-sm">
        No summary data available.
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6">
      {/* Overall Summary */}
      {(overall || onUpdateOverall) && (
        <div className="bg-synoptic-surface border-l-4 border-synoptic-accent rounded-lg p-4">
          <h3 className="text-sm font-semibold text-synoptic-accent mb-2">
            Overall Summary
          </h3>
          {editingOverall ? (
            <textarea
              value={overallValue}
              onChange={(e) => setOverallValue(e.target.value)}
              onBlur={handleOverallSave}
              className="w-full bg-synoptic-surface2 border border-synoptic-border rounded px-3 py-2 text-sm text-synoptic-text outline-none focus:border-synoptic-accent resize-y min-h-[80px]"
              autoFocus
            />
          ) : (
            <p
              className={`text-sm text-synoptic-text leading-relaxed ${
                onUpdateOverall ? 'cursor-pointer hover:bg-synoptic-surface2/50 rounded px-1 -mx-1 transition-colors' : ''
              }`}
              onClick={handleOverallClick}
            >
              {overall || 'Click to add overall summary...'}
            </p>
          )}
        </div>
      )}

      {/* Keywords */}
      {(keywords.length > 0 || onAddKeyword) && (
        <div>
          <h3 className="text-sm font-semibold text-synoptic-text mb-3">
            Keywords
          </h3>
          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1.5 bg-synoptic-cyan/10 text-synoptic-cyan border border-synoptic-cyan/25 rounded-full px-3 py-1 text-sm"
              >
                {kw}
                {onRemoveKeyword && (
                  <button
                    onClick={() => onRemoveKeyword(kw)}
                    className="text-synoptic-cyan/60 hover:text-synoptic-cyan transition-colors text-xs leading-none"
                    aria-label={`Remove keyword ${kw}`}
                  >
                    &#x2715;
                  </button>
                )}
              </span>
            ))}

            {/* Add keyword input */}
            {onAddKeyword && (
              <input
                type="text"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={handleKeywordKeyDown}
                onBlur={() => {
                  if (newKeyword.trim()) handleKeywordAdd()
                }}
                placeholder="Add keyword..."
                className="bg-transparent border border-synoptic-border/50 rounded-full px-3 py-1 text-sm text-synoptic-text placeholder:text-synoptic-text-muted/50 outline-none focus:border-synoptic-cyan/50 w-32"
              />
            )}
          </div>
        </div>
      )}

      {/* Section Summaries */}
      {sectionSummaries.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-synoptic-text mb-3">
            Section Summaries
          </h3>
          <div className="space-y-2">
            {sectionSummaries.map((s) => {
              const isEditing = editingSummaryId === s.id

              return (
                <div
                  key={s.id}
                  className="bg-synoptic-surface2 rounded-lg px-3 py-2"
                >
                  <span className="text-sm font-semibold text-synoptic-text">
                    {s.title || s.id}
                  </span>
                  {isEditing ? (
                    <textarea
                      value={summaryEditValue}
                      onChange={(e) => setSummaryEditValue(e.target.value)}
                      onBlur={() => handleSectionSummarySave(s.id)}
                      className="mt-1 w-full bg-synoptic-surface border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text-muted outline-none focus:border-synoptic-accent resize-y min-h-[40px]"
                      autoFocus
                    />
                  ) : (
                    <p
                      className={`text-sm text-synoptic-text-muted mt-0.5 leading-relaxed ${
                        onUpdateSectionSummary
                          ? 'cursor-pointer hover:text-synoptic-text transition-colors'
                          : ''
                      }`}
                      onClick={() => handleSectionSummaryClick(s.id, s.summary)}
                    >
                      {s.summary}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
