# PolicyLens

PolicyLens compares two versions of a policy and turns meaningful legal wording changes into a readable, evidence-grounded briefing. It is stateless by design: documents are processed in memory and are not stored.

## Features

- Drag-and-drop PDF, DOCX, and TXT uploads
- Local sample terms for a reliable demo without an API key
- Deterministic section comparison and evidence snippets
- Plain-language results with severity, affected audiences, categories, filters, and rankings
- Browser read-aloud for the top changes
- Gemini-ready server boundary at `POST /api/analyze`
- Responsive, accessible interface with reduced reliance on dense legal text

## Architecture

`app/page.tsx` owns the demo workspace and results presentation. `lib/diff.ts` normalizes and segments text and creates deterministic changes. `app/api/analyze/route.ts` provides the stateless JSON analysis endpoint. Gemini integration can be added behind this route without coupling the UI to a provider.

## How It Works

Upload -> Parse -> Section matching -> Deterministic diff -> Plain-language analysis -> Impact ranking -> Evidence-backed report

## Local Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. Select **Try demo** or **Load sample terms** to view the complete results experience without configuration.

For AI analysis, create `.env.local` and add:

```bash
GEMINI_API_KEY=your_key_here
```

Create a key in Google AI Studio. Keep it server-side and never commit the file.

## API

Send JSON to `POST /api/analyze` with `previousText`, `newText`, and optional document names. The endpoint returns document summary, changes, metrics, audiences, categories, and top changes. The current MVP keeps the local deterministic path available for reliable demos; provider-backed interpretation should only be enabled when a valid server key is present.

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Add `GEMINI_API_KEY` in the project environment variables.
4. Deploy.

Production check:

```bash
npm run lint
npm run build
```

PolicyLens explains textual changes for informational purposes and does not provide legal advice.
