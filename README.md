# ◇ Synoptic

**English** | [日本語](./README_ja.md)

**AI-powered PDF structure visualization** — Drop a PDF, get an interactive structural analysis report.

Synoptic analyzes PDF documents and visualizes their structure, citations, relationships, and summaries using AI.

## Packages

| Package | Description | Status |
|---------|-------------|--------|
| [`packages/skill`](./packages/skill) | Claude Code Skill — analyze PDFs via CLI and generate HTML reports | v0.1 ✅ |
| [`packages/viewer`](./packages/viewer) | Next.js GUI — interactive viewer with editing, PDF preview, and export | v0.2 ✅ |

## Quick Start

### Option 1: Claude Code Skill (CLI)

```bash
# Install the skill
cp -r packages/skill ~/.claude/skills/synoptic

# Use it
/synoptic path/to/document.pdf
```

### Option 2: GUI Viewer (Web)

```bash
cd packages/viewer
pnpm install
pnpm dev
# Open http://localhost:3000
```

## How It Works

```
PDF Document
    │
    ▼
[Text Extraction] ──→ pdftotext / PyMuPDF / pdfjs-dist
    │
    ▼
[Page Statistics] ──→ Local computation (no API needed)
    │
    ▼
[AI Analysis] ────→ Claude analyzes structure, citations, relationships
    │
    ▼
[Visualization] ──→ HTML report (Skill) or Interactive GUI (Viewer)
```

## Features

- **Structure Tree** — Hierarchical section headings with expand/collapse
- **Information Heatmap** — Per-page density visualization with figure/table detection
- **Citation Map** — Reference cards with citation counts and page locations
- **Relationship Graph** — Directed graph showing section dependencies
- **Summary** — AI-generated overall and per-section summaries with keywords

## Roadmap

| Version | Feature | Status |
|---------|---------|--------|
| v0.1 | Claude Code Skill — PDF → HTML report | ✅ Released |
| v0.2 | GUI Viewer — interactive editing & export | ✅ Released |
| v0.3 | Image export — PNG/SVG for each visualization tab | 📋 Planned |
| v0.4 | Full Next.js app — PDF viewer + inline editing | 📋 Planned |
| v0.5 | URL sharing — share visualization reports via link | 📋 Planned |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## License

[MIT](./LICENSE)
