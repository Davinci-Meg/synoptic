'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

interface InlineEditorProps {
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  className?: string
  placeholder?: string
}

export default function InlineEditor({
  value,
  onChange,
  multiline = false,
  className = '',
  placeholder = 'Click to edit...',
}: InlineEditorProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  // Keep draft in sync when value changes externally
  useEffect(() => {
    if (!editing) setDraft(value)
  }, [value, editing])

  // Auto-focus and select all when entering edit mode
  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const save = useCallback(() => {
    const trimmed = draft.trim()
    if (trimmed !== value) {
      onChange(trimmed)
    }
    setEditing(false)
  }, [draft, value, onChange])

  const cancel = useCallback(() => {
    setDraft(value)
    setEditing(false)
  }, [value])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        cancel()
      }
      if (e.key === 'Enter' && !multiline) {
        e.preventDefault()
        save()
      }
      // For multiline: Ctrl/Cmd+Enter saves
      if (e.key === 'Enter' && multiline && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        save()
      }
    },
    [cancel, save, multiline],
  )

  if (editing) {
    const sharedClasses =
      'w-full bg-synoptic-surface2 border border-synoptic-border rounded px-2 py-1 ' +
      'text-synoptic-text outline-none focus:border-synoptic-accent transition-colors ' +
      className

    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
          rows={3}
          className={`${sharedClasses} resize-y`}
          placeholder={placeholder}
        />
      )
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
        className={sharedClasses}
        placeholder={placeholder}
      />
    )
  }

  return (
    <span
      onDoubleClick={() => setEditing(true)}
      className={`cursor-pointer hover:bg-synoptic-surface2/50 rounded px-1 -mx-1 transition-colors ${
        value ? '' : 'text-synoptic-text-muted italic'
      } ${className}`}
      title="Double-click to edit"
    >
      {value || placeholder}
    </span>
  )
}
