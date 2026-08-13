# AI Resume Builder

A multi-step resume builder with live preview, AI enhancement, and PDF export. Built with React, Vite, and Framer Motion.

## Features
- 5-step guided wizard (Personal Info, Experience, Education, Skills, Preview)
- Live resume preview — updates as you type
- "Enhance with AI" buttons for summary and job bullet points
- Professional ATS-friendly resume layout (inline styles for PDF fidelity)
- One-click PDF export via html2pdf.js
- Responsive design — mobile + desktop
- Animated step transitions with Framer Motion

## Setup

```bash
npm install
npm run dev
```
Open http://localhost:5173

## Build for Production

```bash
npm run build
# Output in /dist — deploy to Netlify, Vercel, or any static host
```

## Connecting Real AI Enhancement

The "Enhance with AI" buttons currently use demo text. To connect a real AI backend:

1. Create a Next.js or Express API endpoint that calls OpenAI/Anthropic
2. Replace the `await new Promise(...)` demo delays in `src/App.tsx` with real `fetch()` calls:

```ts
// Replace demo delay in enhanceSummary():
const res = await fetch("/api/enhance-summary", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: info.fullName,
    title: info.jobTitle,
    experience: expText,
  }),
});
const { enhanced } = await res.json();
updatePersonal("summary", enhanced);
```

## Customizing the Resume Design

All resume styling is in `src/components/ResumePreview.tsx` using the `styles` object (inline styles for PDF compatibility). Change:
- `styles.name` — font, size, color of the candidate name
- `styles.sectionTitle` — section header styling
- `styles.page` — font family, font size, padding

Common design swaps:
- Replace Georgia serif font with `'Arial', sans-serif` for a modern look
- Change the section border color to match a brand color
- Add a colored sidebar for a two-column layout

## PDF Export

PDF export uses `html2pdf.js` which converts the `#resume-preview` DOM element to PDF via canvas. For best results:
- Use Chrome or Edge (best canvas rendering)
- Keep resume to one page for standard applications
- Avoid very long bullet points

## File Structure

```
src/
  App.tsx                    # Main multi-step wizard
  main.tsx                   # React entry point
  index.css                  # Tailwind base styles
  components/
    ResumePreview.tsx         # Resume layout component
  types/
    resume.ts                 # TypeScript interfaces
index.html
vite.config.ts
tailwind.config.ts
```

## Tech Stack
- React 18 + TypeScript
- Vite 5
- Framer Motion (step animations)
- Tailwind CSS
- html2pdf.js (PDF export)
- Lucide React (icons)
- clsx (class utilities)
