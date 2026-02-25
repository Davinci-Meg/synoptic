import type { AnalysisData } from '@/lib/types'

export async function analyzeDocument(
  text: string,
  apiKey: string
): Promise<AnalysisData> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, apiKey }),
  })

  if (response.status === 401) {
    throw new Error('Invalid API key. Please check your key in Settings.')
  }
  if (response.status === 429) {
    throw new Error('Rate limit exceeded. Please wait and try again.')
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'Analysis request failed.')
  }

  const data = await response.json()
  return data.analysis as AnalysisData
}
