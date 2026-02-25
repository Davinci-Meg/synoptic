import { toPng } from 'html-to-image'

export async function exportToPng(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#0f1117', // synoptic-bg
    pixelRatio: 2, // Retina quality
  })

  const a = window.document.createElement('a')
  a.download = filename
  a.href = dataUrl
  a.click()
}
