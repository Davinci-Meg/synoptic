"""
extract_pdf.py — Extract text from a PDF using PyMuPDF (pymupdf).

Usage:
    python extract_pdf.py <input.pdf> <output.txt>

Produces two output files next to <output.txt>:
    - <output.txt>          Page-delimited plain text
    - extracted_pages.json  Per-page metadata (JSON)

Dependencies:
    pip install pymupdf
"""

import sys
import os
import json

# ---------------------------------------------------------------------------
# Dependency check
# ---------------------------------------------------------------------------
try:
    import pymupdf  # PyMuPDF >= 1.24 exposes itself as 'pymupdf'
except ImportError:
    try:
        import fitz as pymupdf  # older PyMuPDF versions use 'fitz'
    except ImportError:
        print(
            "Error: PyMuPDF is not installed.\n"
            "Please install it with:  pip install pymupdf"
        )
        sys.exit(1)

# ---------------------------------------------------------------------------
# CLI argument validation
# ---------------------------------------------------------------------------

def main():
    if len(sys.argv) != 3:
        print(f"Usage: python {os.path.basename(__file__)} <input.pdf> <output.txt>")
        sys.exit(1)

    input_pdf = sys.argv[1]
    output_txt = sys.argv[2]

    # --- Check that the source PDF exists ---------------------------------
    if not os.path.isfile(input_pdf):
        print(f"File not found: {input_pdf}")
        sys.exit(1)

    # --- Open the PDF -----------------------------------------------------
    try:
        doc = pymupdf.open(input_pdf)
    except Exception:
        print(
            f"Error: Unable to open '{input_pdf}'.\n"
            "The file may be corrupted or password-protected."
        )
        sys.exit(1)

    # --- Extract text per page --------------------------------------------
    pages_meta = []
    text_parts = []

    for page_num in range(len(doc)):
        try:
            page = doc[page_num]
            page_text = page.get_text("text")
        except Exception:
            page_text = ""

        display_num = page_num + 1
        text_parts.append(f"--- PAGE {display_num} ---")
        text_parts.append(page_text)

        char_count = len(page_text.strip())
        pages_meta.append({
            "page": display_num,
            "char_count": char_count,
            "has_text": char_count > 0,
        })

    doc.close()

    # --- Write extracted.txt (page-delimited text) ------------------------
    try:
        os.makedirs(os.path.dirname(os.path.abspath(output_txt)), exist_ok=True)
        with open(output_txt, "w", encoding="utf-8") as f:
            f.write("\n\n".join(text_parts) + "\n")
    except Exception as exc:
        print(f"Error: Could not write output file '{output_txt}': {exc}")
        sys.exit(1)

    # --- Write extracted_pages.json alongside the txt file ----------------
    json_path = os.path.join(
        os.path.dirname(os.path.abspath(output_txt)),
        "extracted_pages.json",
    )

    try:
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(pages_meta, f, indent=2, ensure_ascii=False)
    except Exception as exc:
        print(f"Error: Could not write metadata file '{json_path}': {exc}")
        sys.exit(1)

    # --- Summary ----------------------------------------------------------
    total_pages = len(pages_meta)
    pages_with_text = sum(1 for p in pages_meta if p["has_text"])
    print(f"Extracted {total_pages} page(s) from '{input_pdf}'.")
    print(f"  Pages with text: {pages_with_text}/{total_pages}")
    print(f"  Text output:     {output_txt}")
    print(f"  Metadata:        {json_path}")


if __name__ == "__main__":
    main()
