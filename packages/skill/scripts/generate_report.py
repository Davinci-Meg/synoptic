"""Generate a self-contained HTML report from page_stats.json and analysis.json.

Usage:
    python generate_report.py <page_stats.json> <analysis.json> <output.html>

The script reads a template from references/report_template.html (resolved
relative to the script's own location) and replaces placeholders with the
provided JSON data to produce the final HTML report.
"""

import json
import sys
from pathlib import Path


def read_json_file(filepath: Path) -> dict:
    """Read and parse a JSON file, returning its contents as a dict."""
    try:
        text = filepath.read_text(encoding="utf-8")
    except FileNotFoundError:
        print(f"Error: File not found: {filepath}")
        sys.exit(1)
    except OSError as exc:
        print(f"Error: Could not read file {filepath}: {exc}")
        sys.exit(1)

    try:
        return json.loads(text)
    except json.JSONDecodeError as exc:
        print(f"Error: Invalid JSON in {filepath}: {exc}")
        sys.exit(1)


def main() -> None:
    if len(sys.argv) != 4:
        print("Usage: python generate_report.py <page_stats.json> <analysis.json> <output.html>")
        sys.exit(1)

    page_stats_path = Path(sys.argv[1])
    analysis_path = Path(sys.argv[2])
    output_path = Path(sys.argv[3])

    # Resolve template path relative to the script's own location.
    script_dir = Path(__file__).resolve().parent
    template_path = script_dir / ".." / "references" / "report_template.html"
    template_path = template_path.resolve()

    # Read the template.
    try:
        template = template_path.read_text(encoding="utf-8")
    except FileNotFoundError:
        print(f"Error: Report template not found: {template_path}")
        sys.exit(1)
    except OSError as exc:
        print(f"Error: Could not read template {template_path}: {exc}")
        sys.exit(1)

    # Read the JSON data files.
    page_stats_data = read_json_file(page_stats_path)
    analysis_data = read_json_file(analysis_path)

    # Extract the document title, falling back to a default.
    doc_title = analysis_data.get("title", "Untitled Document")

    # Serialize JSON back to strings for embedding in the template.
    page_stats_json = json.dumps(page_stats_data, ensure_ascii=False)
    analysis_json = json.dumps(analysis_data, ensure_ascii=False)

    # Replace placeholders in the template.
    html = template
    html = html.replace("__PAGE_STATS_DATA__", page_stats_json)
    html = html.replace("__ANALYSIS_DATA__", analysis_json)
    html = html.replace("__DOC_TITLE__", doc_title)

    # Write the output HTML file.
    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(html, encoding="utf-8")
    except OSError as exc:
        print(f"Error: Could not write output file {output_path}: {exc}")
        sys.exit(1)

    print(f"Report generated: {output_path}")


if __name__ == "__main__":
    main()
