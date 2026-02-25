import type { SynopticDocument } from '@/lib/types'

export function exportToJson(doc: SynopticDocument): void {
  const json = JSON.stringify(doc, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = window.document.createElement('a')
  a.download = `synoptic_data_${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.json`
  a.href = url
  a.click()

  URL.revokeObjectURL(url)
}
