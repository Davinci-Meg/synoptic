import type { PageStatsData, PageStats } from '@/lib/types';

// Regex patterns matching the Python version
const FIGURE_RE = /(?:figure|fig\.)\s*\d+/i;
const TABLE_RE = /(?:table|tbl\.)\s*\d+/i;
const BRACKET_CITATION_RE = /\[\d+\]/g;
const AUTHOR_YEAR_CITATION_RE = /\([A-Z][A-Za-z\s\-']+,\s*\d{4}\)/g;

// CJK Unicode ranges for word-count fallback
const CJK_RE = /[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/g;

/**
 * Count words in a text string.
 * Uses whitespace splitting for Latin-based text and falls back to counting
 * individual CJK characters when a significant portion of the text is CJK.
 */
function countWords(text: string): number {
  const cjkChars = text.match(CJK_RE);
  if (cjkChars && cjkChars.length > text.length * 0.3) {
    // CJK-dominant text: count each CJK character as a word plus whitespace-delimited tokens
    const nonCjk = text.replace(CJK_RE, ' ');
    const latinWords = nonCjk.split(/\s+/).filter(Boolean).length;
    return cjkChars.length + latinWords;
  }

  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * Count citation occurrences in a page of text.
 * Counts both bracket-style [1] and author-year style (Author, 2024).
 */
function countCitations(text: string): number {
  const bracketMatches = text.match(BRACKET_CITATION_RE);
  const authorYearMatches = text.match(AUTHOR_YEAR_CITATION_RE);
  return (bracketMatches?.length ?? 0) + (authorYearMatches?.length ?? 0);
}

/**
 * Compute page-level statistics from extracted PDF text.
 * Mirrors the logic of page_stats.py from the Python pipeline.
 *
 * @param pages - Array of page texts (one string per page), as returned by extractTextFromPdf.
 * @returns PageStatsData compatible with page_stats.json
 */
export function computePageStats(pages: string[]): PageStatsData {
  const pageStatsList: PageStats[] = [];
  let maxCharCount = 0;

  // First pass: compute per-page raw counts and find max character count
  for (let i = 0; i < pages.length; i++) {
    const text = pages[i];

    const charCount = text.replace(/\s/g, '').length;
    const lineCount = text.split('\n').filter((line) => line.trim().length > 0).length;
    const wordCount = countWords(text);
    const hasFigures = FIGURE_RE.test(text);
    const hasTables = TABLE_RE.test(text);
    const citationCount = countCitations(text);

    if (charCount > maxCharCount) {
      maxCharCount = charCount;
    }

    pageStatsList.push({
      page: i + 1,
      charCount,
      lineCount,
      wordCount,
      density: 0, // computed in second pass
      hasFigures,
      hasTables,
      citationCount,
    });
  }

  // Second pass: compute density relative to the densest page
  for (const ps of pageStatsList) {
    ps.density = maxCharCount > 0 ? ps.charCount / maxCharCount : 0;
  }

  // Aggregate stats
  const totalChars = pageStatsList.reduce((sum, p) => sum + p.charCount, 0);
  const totalWords = pageStatsList.reduce((sum, p) => sum + p.wordCount, 0);
  const totalPages = pages.length;
  const avgCharsPerPage = totalPages > 0 ? Math.round(totalChars / totalPages) : 0;
  const estimatedReadingMinutes = Math.ceil(totalWords / 250);

  return {
    totalPages,
    totalChars,
    totalWords,
    avgCharsPerPage,
    estimatedReadingMinutes,
    pages: pageStatsList,
  };
}
