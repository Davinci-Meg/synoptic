export function buildAnalysisPrompt(text: string): string {
  return `Analyze the following document text and produce a JSON object with this exact structure. Output ONLY valid JSON, no markdown fences or explanations.

{
  "title": "Document title extracted from the text",
  "structure": {
    "sections": [
      {
        "id": "sec-1",
        "title": "Section heading",
        "level": 1,
        "page": 1,
        "charCount": 1234,
        "summary": "One sentence summary of this section",
        "children": []
      }
    ]
  },
  "citations": {
    "references": [
      {
        "id": "ref-1",
        "label": "[1]",
        "title": "Referenced work title",
        "authors": "Author names",
        "year": 2023
      }
    ],
    "inTextCitations": [
      {
        "referenceId": "ref-1",
        "page": 3,
        "context": "Brief context where citation appears"
      }
    ]
  },
  "relationships": {
    "edges": [
      {
        "from": "sec-1",
        "to": "sec-2",
        "type": "prerequisite",
        "label": "Description of the relationship"
      }
    ]
  },
  "summary": {
    "overall": "2-3 sentence summary of the entire document",
    "keywords": ["keyword1", "keyword2", "keyword3"],
    "sections": [
      {
        "id": "sec-1",
        "summary": "Summary of this section"
      }
    ]
  }
}

Rules:
- Section IDs use format "sec-1", "sec-1-1", "sec-1-1-1" for nesting
- Reference IDs use format "ref-1", "ref-2", etc.
- Relationship types must be one of: prerequisite, supports, contradicts, extends, references
- Section levels: 1 for main headings, 2 for sub-headings, 3+ for deeper nesting
- Provide 5-10 keywords
- charCount should approximate the character count for each section
- page numbers should match where sections appear in the source text

Document text:
${text}`
}
