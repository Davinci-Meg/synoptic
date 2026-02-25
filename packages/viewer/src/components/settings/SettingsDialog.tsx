'use client'

import { useState, useEffect, useRef } from 'react'
import { useSettingsStore } from '@/stores/settingsStore'

interface SettingsDialogProps {
  isOpen: boolean
  onClose: () => void
}

function maskKey(key: string): string {
  if (key.length <= 8) return '****'
  return `${key.slice(0, 3)}...${key.slice(-4)}`
}

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const apiKey = useSettingsStore((s) => s.apiKey)
  const setApiKey = useSettingsStore((s) => s.setApiKey)
  const clearApiKey = useSettingsStore((s) => s.clearApiKey)

  const [inputValue, setInputValue] = useState('')
  const [saved, setSaved] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  // Focus input when dialog opens
  useEffect(() => {
    if (isOpen) {
      setSaved(false)
      setInputValue('')
      // Small delay so the element is rendered before focus
      const t = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const hasKey = apiKey !== null && apiKey.length > 0

  function handleSave() {
    const trimmed = inputValue.trim()
    if (trimmed.length === 0) return
    setApiKey(trimmed)
    setInputValue('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleClear() {
    clearApiKey()
    setInputValue('')
    setSaved(false)
  }

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose()
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md bg-synoptic-surface border border-synoptic-border rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-synoptic-border">
          <h2 className="text-lg font-semibold text-synoptic-text">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 text-synoptic-text-muted hover:text-synoptic-text hover:bg-synoptic-surface2
                       rounded-lg transition-colors"
            aria-label="Close settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* API Key section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-synoptic-text">Anthropic API Key</h3>
              {/* Status indicator */}
              <span
                className={`inline-block w-2 h-2 rounded-full ${hasKey ? 'bg-synoptic-green' : 'bg-synoptic-text-muted'}`}
                title={hasKey ? 'API key is set' : 'No API key configured'}
              />
            </div>

            {/* Current key display */}
            {hasKey && (
              <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-synoptic-surface2 rounded-lg text-sm">
                <span className="text-synoptic-text-muted">Current:</span>
                <code className="text-synoptic-accent font-mono text-xs">
                  {maskKey(apiKey!)}
                </code>
              </div>
            )}

            {/* Input + buttons */}
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="password"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                }}
                placeholder={hasKey ? 'Enter new key to replace...' : 'sk-ant-...'}
                className="flex-1 px-3 py-2 text-sm bg-synoptic-surface2 border border-synoptic-border
                           rounded-lg text-synoptic-text placeholder:text-synoptic-text-muted
                           focus:outline-none focus:border-synoptic-accent focus:ring-1 focus:ring-synoptic-accent
                           transition-colors"
              />
              <button
                onClick={handleSave}
                disabled={inputValue.trim().length === 0}
                className="px-4 py-2 text-sm font-medium bg-synoptic-accent text-white rounded-lg
                           hover:bg-synoptic-accent/90 disabled:opacity-40 disabled:cursor-not-allowed
                           transition-colors"
              >
                Save
              </button>
              {hasKey && (
                <button
                  onClick={handleClear}
                  className="px-3 py-2 text-sm font-medium text-synoptic-red border border-synoptic-border
                             rounded-lg hover:bg-synoptic-red/10 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Saved feedback */}
            {saved && (
              <p className="mt-2 text-xs text-synoptic-green">
                API key saved successfully.
              </p>
            )}

            {/* Privacy notice */}
            <p className="mt-3 text-xs text-synoptic-text-muted leading-relaxed">
              Your API key is stored locally in your browser and never sent to our servers.
              It is only used to make requests directly to the Anthropic API.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
