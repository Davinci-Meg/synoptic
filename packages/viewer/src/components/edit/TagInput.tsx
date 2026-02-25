'use client'

import { useState, useRef } from 'react'

interface TagInputProps {
  tags: string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
  placeholder?: string
}

export default function TagInput({
  tags,
  onAdd,
  onRemove,
  placeholder = 'Add tag...',
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleAdd() {
    const trimmed = draft.trim().toLowerCase()
    if (!trimmed) return
    // Prevent duplicates
    if (tags.some((t) => t.toLowerCase() === trimmed)) {
      setDraft('')
      return
    }
    onAdd(trimmed)
    setDraft('')
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAdd()
    }
    // Backspace on empty input removes last tag
    if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
      onRemove(tags[tags.length - 1])
    }
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 bg-synoptic-cyan/10 text-synoptic-cyan
                     border border-synoptic-cyan/25 rounded-full px-3 py-1 text-sm"
        >
          {tag}
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRemove(tag)
            }}
            className="hover:text-white transition-colors ml-0.5"
            aria-label={`Remove ${tag}`}
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          // Optionally add on blur if there's text
          if (draft.trim()) handleAdd()
        }}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[120px] bg-transparent text-synoptic-text text-sm
                   placeholder:text-synoptic-text-muted outline-none"
      />
    </div>
  )
}
