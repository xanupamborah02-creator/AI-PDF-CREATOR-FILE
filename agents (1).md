# AGENTS — AI PDF Creator

## Project Architecture

This is a minimal single-page application with no framework or build step.

```
/
├── index.html                    # Entire frontend (HTML + CSS + JS in one file)
├── netlify/
│   └── functions/
│       └── generate.mts          # AI generation endpoint (/api/generate)
├── package.json                  # Runtime dependencies
├── netlify.toml                  # Netlify config (headers)
├── README.md
└── AGENTS.md
```

## Key Directories & Files

### `index.html`
The entire frontend lives here. Sections (in order):
- `<header>` — sticky nav with dark/light toggle and mobile hamburger
- `.hero` — headline and CTA
- `#generator` — main AI generator card (topic input, tone/length selects, result display)
- `#features` — feature grid
- `#how-it-works` — numbered steps
- `#pricing` — three-tier pricing cards
- `#faq` — accordion FAQ
- `#contact` — contact info + demo form
- `<footer>`
- `#pdf-template` — hidden div used as the html2pdf.js render source

JS is in a `<script>` block at the bottom. No external JS framework. Uses `fetch('/api/generate')` for AI calls.

### `netlify/functions/generate.mts`
TypeScript Netlify Function. Accepts `POST /api/generate` with JSON body `{ topic, tone, length }`. Validates input, calls Anthropic `claude-haiku-4-5` via the auto-injected `ANTHROPIC_API_KEY` from Netlify AI Gateway, and returns `{ content: string }`.

## Coding Conventions

- **No build step** — keep it that way. `index.html` is deployed as a static file.
- **CSS custom properties** for all theme values; dark mode is `:root`, light mode is `[data-theme="light"]`.
- **No external CSS framework** — all styles are hand-written in the `<style>` block.
- **html2pdf.js** is loaded from cdnjs CDN with SRI hash — do not change the CDN URL without updating the integrity hash.
- **Markdown rendering** is handled with a lightweight regex pipeline in `renderContent()` and the PDF template builder — not a full Markdown parser. Keep it simple; avoid adding marked.js or similar.
- **AI model**: `claude-haiku-4-5` (fast, cost-effective for this use case). If upgrading, check Netlify AI Gateway supported models first.

## Non-Obvious Decisions

- The PDF is rendered from `#pdf-template` (a hidden `<div>` styled with serif print fonts), not from the preview `<div>`. This lets the PDF look different from the dark-mode UI preview.
- Theme is stored in `localStorage` under the key `theme`. Default is `dark`.
- The contact form is intentionally demo-only (no backend submission). Wire up Netlify Forms or a function if real submissions are needed.
- `netlify.toml` sets security headers globally; no redirects are needed since the function path `/api/generate` is resolved automatically by Netlify.
