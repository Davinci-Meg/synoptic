import { NextRequest, NextResponse } from 'next/server'

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

const ANALYSIS_PROMPT = `You are a document analysis assistant. Analyze the following document text and produce a JSON object with this EXACT structure. Output ONLY valid JSON -- no markdown fences, no commentary, no explanation.

Required JSON schema:

{
  "title": "<string: the document's title or best guess>",
  "structure": {
    "sections": [
      {
        "id": "<string: unique kebab-case id, e.g. 'sec-introduction'>",
        "title": "<string: section heading>",
        "level": <number: 1 for top-level, 2 for sub-section, etc.>,
        "page": <number: estimated page number, 0 if unknown>,
        "charCount": <number: approximate character count of this section>,
        "summary": "<string: 1-2 sentence summary of this section>",
        "children": [ <recursively same structure for sub-sections> ]
      }
    ]
  },
  "citations": {
    "references": [
      {
        "id": "<string: unique id, e.g. 'ref-1'>",
        "label": "<string: in-text label, e.g. '1' or 'Smith2020'>",
        "title": "<string: title of the referenced work>",
        "authors": "<string: author names>",
        "year": <number or null: publication year>
      }
    ],
    "inTextCitations": [
      {
        "referenceId": "<string: matching reference id>",
        "page": <number: page where citation appears>,
        "context": "<string: brief surrounding text>"
      }
    ]
  },
  "relationships": {
    "edges": [
      {
        "from": "<string: section id>",
        "to": "<string: section id>",
        "type": "<one of: 'prerequisite' | 'supports' | 'contradicts' | 'extends' | 'references'>",
        "label": "<string: brief description of the relationship>"
      }
    ]
  },
  "summary": {
    "overall": "<string: 3-5 sentence overall summary of the document>",
    "keywords": ["<string>", "...up to 10 keywords"],
    "sections": [
      {
        "id": "<string: matching section id>",
        "summary": "<string: concise section summary>"
      }
    ]
  }
}

Rules:
- All section ids must be unique and use kebab-case.
- Reference ids must be unique.
- Relationship edges must reference valid section ids from your structure output.
- If no citations/references are found, return empty arrays.
- If no relationships can be inferred, return an empty edges array.
- Ensure all JSON is valid and parseable.
- Do NOT wrap the output in markdown code fences.

Document text:
`

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  let body: { text?: string; apiKey?: string }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { text, apiKey } = body

  if (!apiKey) {
    return NextResponse.json({ error: 'API key required' }, { status: 400 })
  }
  if (!text || text.trim().length === 0) {
    return NextResponse.json({ error: 'Text content required' }, { status: 400 })
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8192,
        messages: [
          {
            role: 'user',
            content: ANALYSIS_PROMPT + text,
          },
        ],
      }),
    })

    if (response.status === 401) {
      return NextResponse.json(
        { error: 'Invalid API key. Please check your Anthropic API key in Settings.' },
        { status: 401 },
      )
    }

    if (response.status === 429) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment and try again.' },
        { status: 429 },
      )
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '')
      return NextResponse.json(
        { error: `Anthropic API error (${response.status}): ${errorBody || 'Unknown error'}` },
        { status: response.status },
      )
    }

    const data = await response.json()
    const content: string = data.content?.[0]?.text || ''

    if (!content) {
      return NextResponse.json(
        { error: 'Empty response from analysis model' },
        { status: 500 },
      )
    }

    // Try to parse JSON from the response -- handle potential markdown code blocks
    let jsonStr = content.trim()
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim()
    }

    const analysis = JSON.parse(jsonStr)

    return NextResponse.json({ analysis })
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Failed to parse analysis response. The model returned invalid JSON.' },
        { status: 500 },
      )
    }

    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Analysis request failed: ${message}` },
      { status: 500 },
    )
  }
}
