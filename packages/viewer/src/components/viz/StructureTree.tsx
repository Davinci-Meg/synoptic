'use client'

import { useState, useCallback } from 'react'
import type { SectionNode } from '@/lib/types'
import { SECTION_COLORS } from '@/lib/types'

interface StructureTreeProps {
  sections: SectionNode[]
  onNodeClick?: (page: number) => void
  onUpdateTitle?: (id: string, title: string) => void
  onUpdateSummary?: (id: string, summary: string) => void
  onUpdateColor?: (id: string, color: string) => void
}

const colorPresets = Object.entries(SECTION_COLORS)

function TreeNode({
  node,
  level,
  onNodeClick,
  onUpdateTitle,
  onUpdateSummary,
  onUpdateColor,
}: {
  node: SectionNode
  level: number
  onNodeClick?: (page: number) => void
  onUpdateTitle?: (id: string, title: string) => void
  onUpdateSummary?: (id: string, summary: string) => void
  onUpdateColor?: (id: string, color: string) => void
}) {
  const [expanded, setExpanded] = useState(!node.collapsed)
  const [editingTitle, setEditingTitle] = useState(false)
  const [editingSummary, setEditingSummary] = useState(false)
  const [titleValue, setTitleValue] = useState(node.title)
  const [summaryValue, setSummaryValue] = useState(node.summary)
  const [showColors, setShowColors] = useState(false)

  const hasChildren = node.children && node.children.length > 0

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setExpanded((prev) => !prev)
  }, [])

  const handleRowClick = useCallback(() => {
    onNodeClick?.(node.page)
  }, [onNodeClick, node.page])

  const handleTitleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingTitle(true)
    setTitleValue(node.title)
  }, [node.title])

  const handleTitleSave = useCallback(() => {
    setEditingTitle(false)
    if (titleValue.trim() && titleValue !== node.title) {
      onUpdateTitle?.(node.id, titleValue.trim())
    }
  }, [titleValue, node.id, node.title, onUpdateTitle])

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleTitleSave()
      } else if (e.key === 'Escape') {
        setEditingTitle(false)
        setTitleValue(node.title)
      }
    },
    [handleTitleSave, node.title]
  )

  const handleSummaryClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      setEditingSummary(true)
      setSummaryValue(node.summary)
    },
    [node.summary]
  )

  const handleSummarySave = useCallback(() => {
    setEditingSummary(false)
    if (summaryValue !== node.summary) {
      onUpdateSummary?.(node.id, summaryValue)
    }
  }, [summaryValue, node.id, node.summary, onUpdateSummary])

  const handleColorClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setShowColors((prev) => !prev)
  }, [])

  const handleColorSelect = useCallback(
    (color: string) => {
      onUpdateColor?.(node.id, color)
      setShowColors(false)
    },
    [node.id, onUpdateColor]
  )

  const titleClassName =
    level === 1
      ? 'text-base text-synoptic-accent font-semibold'
      : level === 2
        ? 'text-[15px] text-synoptic-text font-semibold'
        : 'text-sm text-synoptic-text-muted font-semibold'

  return (
    <div>
      <div
        className="group flex items-start gap-2 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-synoptic-surface2 transition-colors"
        style={{ paddingLeft: `${(level - 1) * 20 + 12}px` }}
        onClick={handleRowClick}
      >
        {/* Toggle arrow */}
        <button
          onClick={handleToggle}
          className="mt-0.5 w-4 h-4 flex items-center justify-center text-synoptic-text-muted shrink-0"
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          {hasChildren ? (
            <span
              className="inline-block transition-transform duration-150 text-xs"
              style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
            >
              &#9654;
            </span>
          ) : (
            <span className="w-4" />
          )}
        </button>

        {/* Color dot */}
        <div className="relative mt-1.5 shrink-0">
          <button
            onClick={handleColorClick}
            className="block rounded-full"
            style={{
              width: 5,
              height: 5,
              backgroundColor: node.color || SECTION_COLORS.blue,
            }}
            aria-label="Change section color"
          />
          {showColors && (
            <div className="absolute left-0 top-3 z-20 flex gap-1 p-1.5 bg-synoptic-surface2 border border-synoptic-border rounded-lg shadow-lg">
              {colorPresets.map(([name, color]) => (
                <button
                  key={name}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleColorSelect(color)
                  }}
                  className="w-5 h-5 rounded-full border border-synoptic-border hover:scale-125 transition-transform"
                  style={{ backgroundColor: color }}
                  aria-label={`Set color to ${name}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Title */}
            {editingTitle ? (
              <input
                type="text"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={handleTitleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="bg-synoptic-surface2 border border-synoptic-border rounded px-1.5 py-0.5 text-synoptic-text outline-none focus:border-synoptic-accent"
                autoFocus
              />
            ) : (
              <span
                className={`${titleClassName} truncate`}
                onDoubleClick={handleTitleDoubleClick}
              >
                {node.title}
              </span>
            )}

            {/* Badges */}
            <span className="text-xs bg-synoptic-accent-dim/40 text-synoptic-text-muted px-1.5 py-0.5 rounded shrink-0">
              p.{node.page}
            </span>
            <span className="text-xs bg-synoptic-surface2 text-synoptic-text-muted px-1.5 py-0.5 rounded shrink-0">
              {node.charCount.toLocaleString()} chars
            </span>
          </div>

          {/* Summary */}
          {editingSummary ? (
            <textarea
              value={summaryValue}
              onChange={(e) => setSummaryValue(e.target.value)}
              onBlur={handleSummarySave}
              onClick={(e) => e.stopPropagation()}
              className="mt-1 w-full bg-synoptic-surface2 border border-synoptic-border rounded px-2 py-1 text-sm text-synoptic-text-muted outline-none focus:border-synoptic-accent resize-y min-h-[40px]"
              autoFocus
            />
          ) : (
            node.summary && (
              <p
                className="mt-0.5 text-sm text-synoptic-text-muted truncate cursor-text"
                onClick={handleSummaryClick}
              >
                {node.summary}
              </p>
            )
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onNodeClick={onNodeClick}
              onUpdateTitle={onUpdateTitle}
              onUpdateSummary={onUpdateSummary}
              onUpdateColor={onUpdateColor}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function StructureTree({
  sections,
  onNodeClick,
  onUpdateTitle,
  onUpdateSummary,
  onUpdateColor,
}: StructureTreeProps) {
  if (!sections || sections.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-synoptic-text-muted text-sm">
        No document structure detected.
      </div>
    )
  }

  return (
    <div className="py-2">
      {sections.map((section) => (
        <TreeNode
          key={section.id}
          node={section}
          level={section.level}
          onNodeClick={onNodeClick}
          onUpdateTitle={onUpdateTitle}
          onUpdateSummary={onUpdateSummary}
          onUpdateColor={onUpdateColor}
        />
      ))}
    </div>
  )
}
