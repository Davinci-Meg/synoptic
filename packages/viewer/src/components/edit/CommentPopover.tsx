'use client'

import { useState, useRef, useEffect } from 'react'
import type { Comment } from '@/lib/types'

interface CommentPopoverProps {
  targetType: Comment['targetType']
  targetId: string
  comments: Comment[]
  onAdd: (text: string) => void
  onDelete: (id: string) => void
}

export default function CommentPopover({
  targetType,
  targetId,
  comments,
  onAdd,
  onDelete,
}: CommentPopoverProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Filter comments for this target
  const filtered = comments.filter(
    (c) => c.targetType === targetType && c.targetId === targetId,
  )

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

  // Auto-focus textarea when popover opens
  useEffect(() => {
    if (open && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [open])

  function handleAdd() {
    const trimmed = draft.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setDraft('')
  }

  function formatTimestamp(iso: string) {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex items-center justify-center p-1 text-synoptic-text-muted
                   hover:text-synoptic-text hover:bg-synoptic-surface2 rounded-lg transition-colors"
        aria-label="Comments"
      >
        <span className="text-sm leading-none" role="img" aria-hidden>
          &#x1F4AC;
        </span>
        {filtered.length > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[16px] h-4 flex items-center justify-center
                       bg-synoptic-accent text-white text-[10px] font-bold rounded-full px-1"
          >
            {filtered.length}
          </span>
        )}
      </button>

      {/* Popover */}
      {open && (
        <div
          className="absolute right-0 top-full mt-1 bg-synoptic-surface border border-synoptic-border
                     rounded-lg shadow-xl p-3 z-50 max-w-xs w-72"
        >
          {/* Comment list */}
          {filtered.length > 0 && (
            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {filtered.map((comment) => (
                <div
                  key={comment.id}
                  className="flex items-start gap-2 bg-synoptic-surface2 rounded-lg p-2 text-sm"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-synoptic-text break-words">{comment.text}</p>
                    <p className="text-synoptic-text-muted text-xs mt-1">
                      {formatTimestamp(comment.createdAt)}
                    </p>
                  </div>
                  <button
                    onClick={() => onDelete(comment.id)}
                    className="shrink-0 text-synoptic-text-muted hover:text-synoptic-red
                               transition-colors p-0.5"
                    aria-label="Delete comment"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* New comment */}
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault()
                handleAdd()
              }
            }}
            rows={2}
            placeholder="Add a comment..."
            className="w-full bg-synoptic-surface2 border border-synoptic-border rounded-lg px-2 py-1.5
                       text-sm text-synoptic-text placeholder:text-synoptic-text-muted
                       outline-none focus:border-synoptic-accent transition-colors resize-none"
          />
          <button
            onClick={handleAdd}
            disabled={!draft.trim()}
            className="mt-2 w-full px-3 py-1.5 text-sm font-medium rounded-lg transition-colors
                       bg-synoptic-accent text-white hover:bg-synoptic-accent/80
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      )}
    </div>
  )
}
