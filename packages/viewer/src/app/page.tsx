'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Header } from '@/components/layout/Header'
import { SplitPane } from '@/components/layout/SplitPane'
import { StatusBar } from '@/components/layout/StatusBar'
import { VizTabs } from '@/components/viz/VizTabs'
import { PdfDropZone } from '@/components/pdf/PdfDropZone'
import { SettingsDialog } from '@/components/settings/SettingsDialog'
import { useDocumentStore } from '@/stores/documentStore'
import { useCommentStore } from '@/stores/commentStore'
import { usePdfNavigation } from '@/hooks/usePdfNavigation'
import { useExport } from '@/hooks/useExport'
import { computePageStats } from '@/lib/pdf/stats'
import { analyzeDocument } from '@/lib/ai/client'
import { useSettingsStore } from '@/stores/settingsStore'
import type { AnalysisData, PageStatsData, SectionNode, SynopticDocument, TabId } from '@/lib/types'

const PdfViewer = dynamic(() => import('@/components/pdf/PdfViewer').then(m => ({ default: m.PdfViewer })), { ssr: false })
const StructureTree = dynamic(() => import('@/components/viz/StructureTree').then(m => ({ default: m.StructureTree })), { ssr: false })
const Heatmap = dynamic(() => import('@/components/viz/Heatmap').then(m => ({ default: m.Heatmap })), { ssr: false })
const CitationMap = dynamic(() => import('@/components/viz/CitationMap').then(m => ({ default: m.CitationMap })), { ssr: false })
const RelationGraph = dynamic(() => import('@/components/viz/RelationGraph').then(m => ({ default: m.RelationGraph })), { ssr: false })
const Summary = dynamic(() => import('@/components/viz/Summary').then(m => ({ default: m.Summary })), { ssr: false })

// Lazy import for extractTextFromPdf to avoid SSR issues with pdfjs-dist
async function extractTextFromPdf(file: File): Promise<string[]> {
  const { extractTextFromPdf: extract } = await import('@/lib/pdf/extract')
  return extract(file)
}

export default function HomePage() {
  const {
    document: doc,
    pdfFile,
    activeTab,
    setActiveTab,
    loadFromJson,
    loadFromSynopticFile,
    setPdfFile,
    updateSectionTitle,
    updateSectionColor,
    updateSectionSummary,
    updateReference,
    addReference,
    deleteReference,
    addEdge,
    deleteEdge,
    updateEdgeType,
    updateNodePositions,
    updateOverallSummary,
    updateSectionSummaryText,
    addKeyword,
    removeKeyword,
    addPageAnnotation,
  } = useDocumentStore()

  const comments = useCommentStore((s) => s.comments)
  const apiKey = useSettingsStore((s) => s.apiKey)
  const { currentPage, totalPages, setTotalPages, goToPage } = usePdfNavigation()
  const { handleExport } = useExport()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Pending JSON files for two-file v0.1 import
  const [pendingJsons, setPendingJsons] = useState<Map<string, unknown>>(new Map())

  // Try to load v0.1 pair when we have both files
  useEffect(() => {
    if (pendingJsons.size < 2) return

    let analysis: AnalysisData | null = null
    let pageStats: PageStatsData | null = null

    for (const [name, data] of pendingJsons) {
      const d = data as Record<string, unknown>
      if ('structure' in d || 'title' in d) {
        analysis = d as unknown as AnalysisData
      } else if ('totalPages' in d || 'pages' in d) {
        pageStats = d as unknown as PageStatsData
      }
      // Also check filename hints
      if (!analysis && name.includes('analysis')) {
        analysis = d as unknown as AnalysisData
      }
      if (!pageStats && name.includes('stats')) {
        pageStats = d as unknown as PageStatsData
      }
    }

    if (analysis && pageStats) {
      loadFromJson(analysis, pageStats)
      setPendingJsons(new Map())
    }
  }, [pendingJsons, loadFromJson])

  const handleJsonDrop = useCallback((data: unknown, filename: string) => {
    const d = data as Record<string, unknown>

    // Check if it's a v0.2 SynopticDocument
    if (d.version === '0.2' && 'analysis' in d && 'pageStats' in d) {
      loadFromSynopticFile(d as unknown as SynopticDocument)
      return
    }

    // Check if it's a standalone analysis.json with both analysis and stats
    if ('structure' in d && 'totalPages' in d) {
      // Single file with everything
      loadFromJson(d as unknown as AnalysisData, d as unknown as PageStatsData)
      return
    }

    // Accumulate for two-file import
    setPendingJsons((prev) => {
      const next = new Map(prev)
      next.set(filename, data)
      return next
    })
  }, [loadFromJson, loadFromSynopticFile])

  const handlePdfDrop = useCallback(async (file: File) => {
    setPdfFile(file)
    setError(null)

    try {
      // Extract text and compute stats client-side
      const pages = await extractTextFromPdf(file)
      const stats = computePageStats(pages)
      setTotalPages(stats.totalPages)

      // If no document loaded yet, create one with just stats
      if (!doc) {
        const emptyAnalysis: AnalysisData = {
          title: file.name.replace(/\.pdf$/i, ''),
          structure: { sections: [] },
          citations: { references: [], inTextCitations: [] },
          relationships: { edges: [] },
          summary: { overall: '', keywords: [], sections: [] },
        }
        loadFromJson(emptyAnalysis, stats)
      }

      // If API key is available, run full analysis
      if (apiKey) {
        setAnalyzing(true)
        try {
          const fullText = pages.map((p, i) => `--- PAGE ${i + 1} ---\n${p}`).join('\n\n')
          const analysis = await analyzeDocument(fullText, apiKey)
          loadFromJson(analysis, stats)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Analysis failed')
        } finally {
          setAnalyzing(false)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process PDF')
    }
  }, [doc, apiKey, setPdfFile, setTotalPages, loadFromJson])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Tab switching with number keys (when not in an input)
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return

      const tabs: TabId[] = ['structure', 'heatmap', 'citations', 'relationships', 'summary']
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault()
        setActiveTab(tabs[parseInt(e.key) - 1])
      }

      // PDF page navigation
      if (e.key === 'ArrowLeft') goToPage(currentPage - 1)
      if (e.key === 'ArrowRight') goToPage(currentPage + 1)

      // Ctrl+S: save JSON
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleExport('json')
      }

      // Ctrl+E: export PNG
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault()
        handleExport('png')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setActiveTab, goToPage, currentPage, handleExport])

  // Gather section summaries for Summary tab
  const sectionSummaries = useMemo(() => {
    if (!doc) return []
    const result: { id: string; title?: string; summary: string }[] = []
    function collect(sections: SectionNode[]) {
      for (const sec of sections) {
        if (sec.summary) {
          result.push({ id: sec.id, title: sec.title, summary: sec.summary })
        }
        if (sec.children) collect(sec.children)
      }
    }
    collect(doc.analysis.structure.sections)
    return result
  }, [doc])

  const docTitle = doc?.title || 'Synoptic Viewer'

  // Left pane: PDF viewer or drop zone
  const leftPane = pdfFile ? (
    <PdfViewer
      file={pdfFile}
      currentPage={currentPage}
      onPageChange={goToPage}
    />
  ) : (
    <PdfDropZone onPdfDrop={handlePdfDrop} onJsonDrop={handleJsonDrop} />
  )

  // Right pane: visualization tabs
  const rightPane = (
    <div className="flex flex-col h-full">
      {analyzing && (
        <div className="bg-synoptic-accent-dim text-white text-sm px-4 py-2 flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Analyzing document with Claude...
        </div>
      )}
      {error && (
        <div className="bg-synoptic-red/20 text-synoptic-red text-sm px-4 py-2 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-2 hover:opacity-70">&times;</button>
        </div>
      )}
      {!doc && !pdfFile ? (
        <div className="flex-1 flex items-center justify-center">
          <PdfDropZone onPdfDrop={handlePdfDrop} onJsonDrop={handleJsonDrop} />
        </div>
      ) : (
        <VizTabs activeTab={activeTab} onTabChange={setActiveTab}>
          <div id="viz-panel" className="flex-1 overflow-auto p-4">
            {activeTab === 'structure' && doc && (
              <StructureTree
                sections={doc.analysis.structure.sections}
                onNodeClick={goToPage}
                onUpdateTitle={updateSectionTitle}
                onUpdateSummary={updateSectionSummary}
                onUpdateColor={updateSectionColor}
              />
            )}
            {activeTab === 'heatmap' && doc && (
              <Heatmap
                pages={doc.pageStats.pages}
                onCellClick={goToPage}
                annotations={doc.pageAnnotations}
                onAddAnnotation={(page, text) => addPageAnnotation({ pageNumber: page, text })}
              />
            )}
            {activeTab === 'citations' && doc && (
              <CitationMap
                references={doc.analysis.citations.references}
                inTextCitations={doc.analysis.citations.inTextCitations}
                onUpdateReference={updateReference}
                onAddReference={addReference}
                onDeleteReference={deleteReference}
                onCitationClick={goToPage}
              />
            )}
            {activeTab === 'relationships' && doc && (
              <RelationGraph
                edges={doc.analysis.relationships.edges}
                sections={doc.analysis.structure.sections}
                nodePositions={doc.nodePositions}
                onNodeClick={(_id, page) => goToPage(page)}
                onAddEdge={addEdge}
                onDeleteEdge={deleteEdge}
                onUpdateEdgeType={updateEdgeType}
                onNodePositionsChange={updateNodePositions}
              />
            )}
            {activeTab === 'summary' && doc && (
              <Summary
                overall={doc.analysis.summary.overall}
                keywords={doc.analysis.summary.keywords}
                sectionSummaries={sectionSummaries}
                onUpdateOverall={updateOverallSummary}
                onAddKeyword={addKeyword}
                onRemoveKeyword={removeKeyword}
                onUpdateSectionSummary={updateSectionSummaryText}
              />
            )}
          </div>
        </VizTabs>
      )}
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      <Header
        title={docTitle}
        onExport={handleExport}
        onSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 overflow-hidden">
        {doc || pdfFile ? (
          <SplitPane left={leftPane} right={rightPane} />
        ) : (
          <div className="h-full flex items-center justify-center p-8">
            <PdfDropZone onPdfDrop={handlePdfDrop} onJsonDrop={handleJsonDrop} />
          </div>
        )}
      </main>

      <StatusBar
        totalPages={doc?.pageStats.totalPages || 0}
        totalWords={doc?.pageStats.totalWords || 0}
        readingMinutes={doc?.pageStats.estimatedReadingMinutes || 0}
        editCount={doc?.editCount || 0}
        commentCount={comments.length}
      />

      <SettingsDialog isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}
