# AI PDF Creator

An AI-powered PDF document creator that lets users enter any topic and instantly receive a professionally structured document, which can be downloaded as a PDF or copied to the clipboard.

## Key Technologies

- **Frontend**: Single-file HTML/CSS/JS (`index.html`) — no framework, no build step
- **AI**: [Anthropic Claude](https://anthropic.com) via [Netlify AI Gateway](https://docs.netlify.com/build/ai-gateway/overview/)
- **PDF generation**: [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) loaded from CDN
- **Backend**: Netlify Function (`netlify/functions/generate.mts`) — TypeScript serverless function
- **Hosting**: [Netlify](https://netlify.com)

## Features

- 🤖 AI content generation (Claude claude-haiku-4-5)
- ⬇️ One-click PDF download (client-side, html2pdf.js)
- 📋 Copy to clipboard
- 🌙 Dark/light mode toggle (persisted in localStorage)
- 📱 Fully responsive / mobile-friendly
- ✨ Tone and length options (professional, academic, casual, persuasive)
- Landing page sections: Features, How It Works, Pricing, FAQ, Contact

## Running Locally

```bash
# Install dependencies
npm install

# Start local dev server (requires Netlify CLI)
netlify dev --port 8889
```

Open [http://localhost:8889](http://localhost:8889).

> **Note:** AI generation requires Netlify AI Gateway, which activates after a production deploy. During local development, the `/api/generate` endpoint may return errors unless `ANTHROPIC_API_KEY` is set in your environment.
