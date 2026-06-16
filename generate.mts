import type { Context } from '@netlify/functions'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()

const MODEL = 'claude-haiku-4-5'

const SUPPORTED_LANGUAGES: Record<string, string> = {
  english: 'English',
  hindi: 'Hindi',
  assamese: 'Assamese',
  bengali: 'Bengali',
  spanish: 'Spanish',
  french: 'French',
  german: 'German',
  arabic: 'Arabic',
}

const TONES = ['professional', 'academic', 'casual', 'persuasive']
const LENGTHS = ['standard', 'brief', 'detailed']

const LENGTH_SPEC: Record<string, string> = {
  brief: 'approximately 300-400 words',
  standard: 'approximately 600-900 words',
  detailed: 'approximately 900-1300 words',
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

function errorResponse(message: string, status = 400) {
  return jsonResponse({ error: message }, status)
}

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return errorResponse('Invalid JSON body.', 400)
  }

  const action = typeof body.action === 'string' ? body.action : 'generate'

  if (action !== 'generate' && action !== 'translate') {
    return errorResponse('Invalid action. Must be "generate" or "translate".', 400)
  }

  try {
    if (action === 'generate') {
      return await handleGenerate(body)
    }
    return await handleTranslate(body)
  } catch (err: any) {
    console.error(`AI ${action} error:`, err)
    return errorResponse(
      action === 'generate'
        ? 'AI generation failed. Please try again.'
        : 'AI translation failed. Please try again.',
      500
    )
  }
}

async function handleGenerate(body: any) {
  const topic = typeof body.topic === 'string' ? body.topic.trim() : ''
  const tone = TONES.includes(body.tone) ? body.tone : 'professional'
  const length = LENGTHS.includes(body.length) ? body.length : 'standard'

  if (!topic || topic.length < 3) {
    return errorResponse('Topic must be at least 3 characters.', 400)
  }
  if (topic.length > 300) {
    return errorResponse('Topic must be under 300 characters.', 400)
  }

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `You are a professional content writer. Generate a comprehensive, well-structured document about the following topic: "${topic}"

Write in a ${tone} tone. The document should include:
1. An engaging title
2. An executive summary (2-3 sentences)
3. Introduction section
4. 3-5 main sections with detailed content
5. Key takeaways / conclusion
6. References or further reading suggestions

Format the output as clean, readable text with clear section headings using "##" for main headings and "###" for subheadings. Use bullet points where appropriate. Make it professional, informative, and ${LENGTH_SPEC[length]}.`,
      },
    ],
  })

  const content = message.content[0]?.type === 'text' ? message.content[0].text : ''

  if (!content) {
    return errorResponse('AI returned an empty response. Please try again.', 502)
  }

  return jsonResponse({ content })
}

async function handleTranslate(body: any) {
  const content = typeof body.content === 'string' ? body.content.trim() : ''
  const targetLanguageKey = typeof body.targetLanguage === 'string' ? body.targetLanguage.toLowerCase().trim() : ''

  if (!content) {
    return errorResponse('No content provided to translate.', 400)
  }
  if (content.length > 20000) {
    return errorResponse('Content is too long to translate (max 20,000 characters).', 400)
  }
  if (!targetLanguageKey || !SUPPORTED_LANGUAGES[targetLanguageKey]) {
    return errorResponse(
      `Unsupported target language. Supported: ${Object.values(SUPPORTED_LANGUAGES).join(', ')}.`,
      400
    )
  }

  const targetLanguageName = SUPPORTED_LANGUAGES[targetLanguageKey]

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `Translate the following document into ${targetLanguageName}.

Strict rules:
- Preserve all Markdown-style structure exactly: "##" headings, "###" subheadings, "-" bullet points, "**bold**", "*italic*", and paragraph breaks.
- Do not add commentary, notes, or explanations — output only the translated document.
- Do not translate or alter the Markdown symbols themselves, only the text content.
- Keep numbers, proper nouns, and URLs unchanged unless a localized form is standard.
- Maintain the same section order and overall structure as the original.

Document to translate:

"""
${content}
"""`,
      },
    ],
  })

  const translated = message.content[0]?.type === 'text' ? message.content[0].text : ''

  if (!translated) {
    return errorResponse('AI returned an empty translation. Please try again.', 502)
  }

  return jsonResponse({ content: translated, targetLanguage: targetLanguageName })
}

export const config = {
  path: '/api/generate',
}
