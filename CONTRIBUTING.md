# Contributing to Synoptic

Thank you for your interest in contributing!

## Development Setup

### Prerequisites

- Node.js 20+
- pnpm 9+
- Python 3.10+ (for skill scripts)

### Viewer (Next.js)

```bash
cd packages/viewer
pnpm install
pnpm dev
```

### Skill (Python scripts)

```bash
# Install dependencies
pip install pymupdf

# Test extraction
python packages/skill/scripts/extract_pdf.py test.pdf output.txt

# Test statistics
python packages/skill/scripts/page_stats.py output.txt stats.json
```

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(viewer): add PNG export for heatmap tab
fix(skill): handle password-protected PDFs gracefully
docs: update README with new installation steps
chore(viewer): update dependencies
```

### Types

- `feat` — New feature
- `fix` — Bug fix
- `docs` — Documentation changes
- `chore` — Maintenance tasks
- `refactor` — Code restructuring without behavior change
- `test` — Adding or updating tests

### Scopes

- `skill` — Changes to packages/skill
- `viewer` — Changes to packages/viewer
- No scope — Root-level changes

## Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes and commit following the convention above
4. Push and open a PR against `main`
5. Describe your changes and link any related issues

## Code Style

- TypeScript: strict mode, no `any` unless necessary
- React: functional components with hooks
- CSS: Tailwind utility classes with synoptic color theme
- Python: standard library preferred, friendly error messages

## Reporting Issues

Use the [issue templates](./.github/ISSUE_TEMPLATE/) to report bugs or request features.
