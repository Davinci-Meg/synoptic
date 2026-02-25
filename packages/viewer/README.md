# Synoptic Viewer

Interactive GUI for viewing, editing, and exporting PDF structure analysis.

## Setup

```bash
pnpm install
pnpm dev
# Open http://localhost:3000
```

## Input Formats

| Format | How to Load |
|--------|-------------|
| v0.1 JSON pair | Drop `analysis.json` + `page_stats.json` |
| v0.2 JSON | Drop a single `synoptic_data_*.json` file |
| PDF | Drop a `.pdf` file (requires API key for full analysis) |

## Features

- **PDF Viewer** — react-pdf with page navigation and zoom
- **5 Visualization Tabs** — Structure, Heatmap, Citations, Relationships, Summary
- **Inline Editing** — Double-click to edit titles, summaries, keywords
- **React Flow Graph** — Drag nodes, add/delete edges for relationships
- **Export** — PNG (current tab), PDF (full report), JSON (editable data)
- **BYOK** — Bring Your Own Key for Claude API analysis

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Next.js 15 (App Router) | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| React Flow | Relationship graph |
| react-pdf (pdfjs-dist) | PDF viewer |
| Zustand | State management |
| html-to-image | PNG export |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `1` - `5` | Switch tabs |
| `←` / `→` | PDF page navigation |
| `Ctrl+S` | Save as JSON |
| `Ctrl+E` | Export current tab as PNG |
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` | Redo |

## Environment Variables

No server-side environment variables required. Claude API key is stored in browser localStorage (BYOK model).
