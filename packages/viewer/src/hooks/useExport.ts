import { useCallback } from 'react'
import { exportToPng } from '@/lib/export/toPng'
import { exportToPdf } from '@/lib/export/toPdf'
import { exportToJson } from '@/lib/export/toJson'
import { useDocumentStore } from '@/stores/documentStore'

export function useExport() {
  const document = useDocumentStore((s) => s.document)

  const handleExport = useCallback(
    async (type: 'png' | 'pdf' | 'json') => {
      if (!document) return

      const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[T:]/g, '-')

      if (type === 'png') {
        const activeTab = useDocumentStore.getState().activeTab
        const panel = window.document.getElementById('viz-panel')
        if (panel) {
          await exportToPng(panel, `synoptic_${activeTab}_${timestamp}.png`)
        }
      } else if (type === 'pdf') {
        await exportToPdf(document)
      } else if (type === 'json') {
        exportToJson(document)
      }
    },
    [document],
  )

  return { handleExport }
}
