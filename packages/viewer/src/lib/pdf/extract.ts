/**
 * Extract text from a PDF file, returning one string per page.
 * Uses pdfjs-dist to load the document client-side and iterate over each page's
 * text content items.
 *
 * pdfjs-dist is imported lazily to avoid SSR issues (DOMMatrix not defined).
 */
export async function extractTextFromPdf(file: File): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist')

  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise

  const pages: string[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const textContent = await page.getTextContent()

    let pageText = ''
    for (const item of textContent.items) {
      if ('str' in item) {
        pageText += item.str
        if ('hasEOL' in item && item.hasEOL) {
          pageText += '\n'
        } else {
          pageText += ' '
        }
      }
    }

    pages.push(pageText.trimEnd())
  }

  return pages
}
