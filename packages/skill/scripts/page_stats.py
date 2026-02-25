#!/usr/bin/env python3
"""
page_stats.py - Calculate per-page statistics from extracted text.

Runs locally with NO API calls. Standard library only.

Usage:
    python page_stats.py <extracted.txt> <output.json>

Input:  extracted text file with page delimiters in format "--- PAGE N ---"
Output: JSON file with per-page and aggregate statistics.
"""

import sys
import json
import re
import math


def parse_pages(text):
    """Split text into pages using '--- PAGE N ---' delimiters.

    Returns a list of (page_number, page_text) tuples.
    """
    delimiter_pattern = re.compile(r"^---\s*PAGE\s+(\d+)\s*---\s*$", re.MULTILINE)
    splits = delimiter_pattern.split(text)

    # splits looks like: [before_first_delimiter, page_num, page_text, page_num, page_text, ...]
    # The first element is any text before the first delimiter (usually empty or preamble).
    pages = []
    # Start at index 1, stepping by 2: (page_number_str, page_text)
    for i in range(1, len(splits), 2):
        page_num = int(splits[i])
        page_text = splits[i + 1] if (i + 1) < len(splits) else ""
        pages.append((page_num, page_text))

    return pages


def count_words(text):
    """Count words by splitting on whitespace.

    For text that is predominantly Japanese (CJK characters), falls back to
    character-based counting where each CJK character counts as one word.
    """
    cjk_pattern = re.compile(
        r"[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF"
        r"\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]"
    )

    cjk_chars = len(cjk_pattern.findall(text))
    all_chars = len(text.replace(" ", "").replace("\t", "").replace("\n", "").replace("\r", ""))

    # If more than half the non-whitespace characters are CJK, use character-based counting
    if all_chars > 0 and cjk_chars / all_chars > 0.5:
        # Count CJK characters individually + whitespace-delimited non-CJK tokens
        non_cjk_text = cjk_pattern.sub(" ", text)
        non_cjk_words = len(non_cjk_text.split())
        return cjk_chars + non_cjk_words
    else:
        return len(text.split())


def count_chars_no_whitespace(text):
    """Count characters after removing all whitespace."""
    return len(re.sub(r"\s", "", text))


def count_non_empty_lines(text):
    """Count lines that are not empty or whitespace-only."""
    return sum(1 for line in text.splitlines() if line.strip())


def has_figures(text):
    """Check for figure references like 'Figure 1', 'Fig. 3', etc."""
    return bool(re.search(r"(?i)(figure|fig\.)\s*\d+", text))


def has_tables(text):
    """Check for table references like 'Table 1', 'Tbl. 2', etc."""
    return bool(re.search(r"(?i)(table|tbl\.)\s*\d+", text))


def count_citations(text):
    """Count citation patterns: [number] and (AuthorName, year)."""
    # Pattern 1: bracketed numbers like [1], [23], [145]
    bracket_citations = re.findall(r"\[\d+\]", text)

    # Pattern 2: parenthetical author-year like (Smith, 2020), (van der Berg, 1998)
    # AuthorName starts with uppercase, year is 4 digits
    author_year_citations = re.findall(
        r"\([A-Z][A-Za-z\s\-']+,\s*\d{4}\)", text
    )

    return len(bracket_citations) + len(author_year_citations)


def compute_page_stats(pages):
    """Compute statistics for each page and aggregate totals."""
    page_stats = []

    for page_num, page_text in pages:
        char_count = count_chars_no_whitespace(page_text)
        line_count = count_non_empty_lines(page_text)
        word_count = count_words(page_text)

        page_stats.append({
            "page": page_num,
            "charCount": char_count,
            "lineCount": line_count,
            "wordCount": word_count,
            "density": 0.0,  # placeholder, computed below
            "hasFigures": has_figures(page_text),
            "hasTables": has_tables(page_text),
            "citationCount": count_citations(page_text),
        })

    # Compute density: charCount / maxCharCount (normalized 0-1)
    max_char_count = max((p["charCount"] for p in page_stats), default=0)
    if max_char_count > 0:
        for p in page_stats:
            p["density"] = round(p["charCount"] / max_char_count, 2)

    # Aggregate totals
    total_pages = len(page_stats)
    total_chars = sum(p["charCount"] for p in page_stats)
    total_words = sum(p["wordCount"] for p in page_stats)
    avg_chars_per_page = round(total_chars / total_pages) if total_pages > 0 else 0
    estimated_reading_minutes = math.ceil(total_words / 250) if total_words > 0 else 0

    return {
        "totalPages": total_pages,
        "totalChars": total_chars,
        "totalWords": total_words,
        "avgCharsPerPage": avg_chars_per_page,
        "estimatedReadingMinutes": estimated_reading_minutes,
        "pages": page_stats,
    }


def main():
    if len(sys.argv) != 3:
        print("Usage: python page_stats.py <extracted.txt> <output.json>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]

    # Read input file
    try:
        with open(input_path, "r", encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        print(f"Error: Input file not found: {input_path}")
        sys.exit(1)
    except PermissionError:
        print(f"Error: Permission denied reading: {input_path}")
        sys.exit(1)
    except Exception as e:
        print(f"Error: Could not read input file: {e}")
        sys.exit(1)

    # Parse pages
    pages = parse_pages(text)
    if not pages:
        print("Error: No pages found. Expected delimiters in format '--- PAGE N ---'.")
        sys.exit(1)

    # Compute statistics
    result = compute_page_stats(pages)

    # Write output
    try:
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
    except PermissionError:
        print(f"Error: Permission denied writing: {output_path}")
        sys.exit(1)
    except Exception as e:
        print(f"Error: Could not write output file: {e}")
        sys.exit(1)

    print(f"Stats written to {output_path} ({result['totalPages']} pages, {result['totalWords']} words)")


if __name__ == "__main__":
    main()
