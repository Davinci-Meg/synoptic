import type { SynopticDocument, SectionNode } from '@/lib/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderSectionsIndented(sections: SectionNode[], depth = 0): string {
  return sections
    .map((section) => {
      const indent = depth * 24
      const fontSize = Math.max(12, 18 - depth * 2)
      const color = section.color ?? '#e4e6f0'
      const charLabel = section.charCount > 0 ? ` (${section.charCount.toLocaleString()} chars)` : ''

      let html = `
        <div style="margin-left:${indent}px; margin-bottom:8px;">
          <div style="font-size:${fontSize}px; font-weight:600; color:${color};">
            ${escapeHtml(section.title)}
            <span style="font-weight:400; font-size:12px; color:#8b8fa8;">
              ${charLabel}${section.page > 0 ? ` &mdash; p.${section.page}` : ''}
            </span>
          </div>
          ${section.summary ? `<div style="font-size:12px; color:#8b8fa8; margin-top:2px;">${escapeHtml(section.summary)}</div>` : ''}
        </div>`

      if (section.children.length > 0) {
        html += renderSectionsIndented(section.children, depth + 1)
      }
      return html
    })
    .join('')
}

// ---------------------------------------------------------------------------
// PDF export (print-based)
// ---------------------------------------------------------------------------

export async function exportToPdf(doc: SynopticDocument): Promise<void> {
  const { analysis, pageStats, comments } = doc

  // Build HTML document with inline dark-theme CSS
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(doc.title)} &mdash; Synoptic Analysis</title>
  <style>
    @media print {
      @page { margin: 0.6in; size: letter; }
      body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      background: #0f1117;
      color: #e4e6f0;
      padding: 40px;
      line-height: 1.5;
    }
    h1, h2, h3, h4 { margin: 0; }
    .cover {
      text-align: center;
      padding: 60px 0 40px;
      border-bottom: 1px solid #2e3348;
      margin-bottom: 32px;
    }
    .cover h1 { font-size: 28px; color: #6c8cff; margin-bottom: 8px; }
    .cover .subtitle { font-size: 14px; color: #8b8fa8; }
    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: #6c8cff;
      margin: 28px 0 12px;
      padding-bottom: 6px;
      border-bottom: 1px solid #2e3348;
    }
    .card {
      background: #1a1d27;
      border: 1px solid #2e3348;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      text-align: left;
      padding: 6px 10px;
      border-bottom: 1px solid #2e3348;
    }
    th { color: #8b8fa8; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
    td { color: #e4e6f0; }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
    }
    .badge-prerequisite { background: #fb923c22; color: #fb923c; }
    .badge-supports { background: #4ade8022; color: #4ade80; }
    .badge-contradicts { background: #f8717122; color: #f87171; }
    .badge-extends { background: #a78bfa22; color: #a78bfa; }
    .badge-references { background: #8b8fa822; color: #8b8fa8; }
    .keyword {
      display: inline-block;
      background: #242836;
      color: #6c8cff;
      padding: 2px 10px;
      border-radius: 9999px;
      font-size: 12px;
      margin: 2px 4px 2px 0;
    }
    .comment-item {
      background: #242836;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 8px;
      font-size: 13px;
    }
    .comment-meta { color: #8b8fa8; font-size: 11px; margin-bottom: 4px; }
  </style>
</head>
<body>

  <!-- Cover Page -->
  <div class="cover">
    <h1>${escapeHtml(doc.title)}</h1>
    <div class="subtitle">
      Synoptic Analysis &mdash;
      ${pageStats.totalPages} pages &bull;
      ${pageStats.totalWords.toLocaleString()} words &bull;
      ~${pageStats.estimatedReadingMinutes} min read
    </div>
  </div>

  <!-- 1. Structure -->
  <div class="section-title">Document Structure</div>
  <div class="card">
    ${renderSectionsIndented(analysis.structure.sections)}
  </div>

  <!-- 2. Heatmap / Stats -->
  <div class="section-title">Page Statistics</div>
  <div class="card">
    <table>
      <thead>
        <tr>
          <th>Page</th>
          <th>Words</th>
          <th>Lines</th>
          <th>Density</th>
          <th>Figures</th>
          <th>Tables</th>
          <th>Citations</th>
        </tr>
      </thead>
      <tbody>
        ${pageStats.pages
          .map(
            (p) => `
          <tr>
            <td>${p.page}</td>
            <td>${p.wordCount.toLocaleString()}</td>
            <td>${p.lineCount}</td>
            <td>${(p.density * 100).toFixed(1)}%</td>
            <td>${p.hasFigures ? 'Yes' : '&mdash;'}</td>
            <td>${p.hasTables ? 'Yes' : '&mdash;'}</td>
            <td>${p.citationCount}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>
  </div>

  <!-- 3. Citations -->
  <div class="section-title">Citations &amp; References</div>
  <div class="card">
    ${
      analysis.citations.references.length > 0
        ? `<table>
            <thead><tr><th>Label</th><th>Authors</th><th>Title</th><th>Year</th></tr></thead>
            <tbody>
              ${analysis.citations.references
                .map(
                  (r) => `
                <tr>
                  <td style="color:#6c8cff;">[${escapeHtml(r.label)}]</td>
                  <td>${escapeHtml(r.authors)}</td>
                  <td>${escapeHtml(r.title)}</td>
                  <td>${r.year ?? '&mdash;'}</td>
                </tr>`,
                )
                .join('')}
            </tbody>
          </table>`
        : '<div style="color:#8b8fa8; font-size:13px;">No references found.</div>'
    }
  </div>

  <!-- 4. Relationships -->
  <div class="section-title">Section Relationships</div>
  <div class="card">
    ${
      analysis.relationships.edges.length > 0
        ? `<table>
            <thead><tr><th>From</th><th>To</th><th>Type</th><th>Label</th></tr></thead>
            <tbody>
              ${analysis.relationships.edges
                .map(
                  (e) => `
                <tr>
                  <td>${escapeHtml(e.from)}</td>
                  <td>${escapeHtml(e.to)}</td>
                  <td><span class="badge badge-${e.type}">${e.type}</span></td>
                  <td>${escapeHtml(e.label)}</td>
                </tr>`,
                )
                .join('')}
            </tbody>
          </table>`
        : '<div style="color:#8b8fa8; font-size:13px;">No relationships found.</div>'
    }
  </div>

  <!-- 5. Summary -->
  <div class="section-title">Summary</div>
  <div class="card">
    <div style="margin-bottom:12px;">${escapeHtml(analysis.summary.overall)}</div>
    ${
      analysis.summary.keywords.length > 0
        ? `<div style="margin-bottom:12px;">
            ${analysis.summary.keywords.map((k) => `<span class="keyword">${escapeHtml(k)}</span>`).join('')}
           </div>`
        : ''
    }
    ${
      analysis.summary.sections.length > 0
        ? analysis.summary.sections
            .map(
              (s) =>
                `<div style="margin-bottom:6px;">
                  <span style="color:#6c8cff; font-weight:600; font-size:13px;">${escapeHtml(s.id)}:</span>
                  <span style="font-size:13px; color:#8b8fa8;"> ${escapeHtml(s.summary)}</span>
                </div>`,
            )
            .join('')
        : ''
    }
  </div>

  <!-- 6. Comments -->
  ${
    comments.length > 0
      ? `
    <div class="section-title">Comments</div>
    <div class="card">
      ${comments
        .map(
          (c) => `
        <div class="comment-item">
          <div class="comment-meta">${escapeHtml(c.author)} &mdash; ${escapeHtml(c.targetType)}:${escapeHtml(c.targetId)} &mdash; ${new Date(c.createdAt).toLocaleDateString()}</div>
          <div>${escapeHtml(c.text)}</div>
        </div>`,
        )
        .join('')}
    </div>`
      : ''
  }

</body>
</html>`

  // Open in new window and trigger print dialog
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    throw new Error('Could not open print window. Please allow pop-ups for this site.')
  }

  printWindow.document.write(html)
  printWindow.document.close()

  // Wait for content to render before printing
  printWindow.addEventListener('load', () => {
    printWindow.focus()
    printWindow.print()
  })
}
