# Synoptic Skill

Claude Code Skill for PDF structure analysis and visualization.

## Installation

```bash
# Copy to Claude Code skills directory
cp -r packages/skill ~/.claude/skills/synoptic
```

## Usage

```bash
# Slash command
/synoptic path/to/document.pdf

# Natural language
Analyze the structure of paper.pdf
この報告書の構造を見せて: report.pdf
```

## Output

Generates `synoptic_report.html` — a self-contained interactive report with 5 tabs:

| Tab | Content |
|-----|---------|
| 🌳 Structure | Hierarchical section tree with page numbers and char counts |
| 🗺️ Heatmap | Per-page information density with figure/table detection |
| 📎 Citations | Reference cards with citation counts and page locations |
| 🔗 Relationships | Directed graph of section dependencies |
| 📝 Summary | AI-generated summaries and keywords |

## Dependencies

```bash
# Primary: poppler-utils
brew install poppler          # macOS
sudo apt install poppler-utils  # Ubuntu

# Fallback: PyMuPDF
pip install pymupdf
```

## How It Works

1. **PDF Text Extraction** — `pdftotext` or PyMuPDF fallback
2. **Page Statistics** — Local computation (no API)
3. **AI Analysis** — Claude analyzes structure, citations, relationships
4. **HTML Report** — Self-contained interactive visualization
5. **Open** — Report opens in your browser
