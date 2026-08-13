# SEO Audit Tool

A FastAPI-based SEO auditing tool with a dark-mode frontend and AI-powered recommendations from GPT-4o-mini.

## Features

- Fetches any public URL and runs 10 SEO checks instantly
- Score gauge (0–100) based on weighted pass/fail/warning results
- AI recommendations: GPT-4o-mini analyzes failures and generates 5–8 prioritized, actionable fixes
- Clean dark-mode single-file frontend (no build step required)
- REST API for programmatic use
- Mobile responsive

## What Each Check Tests

| Check | Pass Condition |
|-------|----------------|
| Title Tag | 50–60 characters |
| Meta Description | 120–160 characters |
| Heading Structure | Exactly 1 H1 tag |
| Image Alt Text | 100% of images have alt text |
| Internal / External Links | At least one link present |
| Server Response Time | Under 1 second |
| Mobile Viewport | `<meta name="viewport">` present |
| Canonical Tag | `<link rel="canonical">` present |
| Open Graph Tags | og:title, og:description, og:image all present |
| Schema Markup | At least one JSON-LD script block |

## Install & Run

```bash
cd 08-seo-audit-tool
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Add your OPENAI_API_KEY to .env

python main.py
```

Open [http://localhost:8000](http://localhost:8000)

## API Usage

### Run an audit

```bash
curl -X POST http://localhost:8000/audit \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

Response shape:
```json
{
  "audit": {
    "url": "https://example.com",
    "score": 72,
    "checks": [...],
    "load_time_ms": 438,
    "word_count": 312
  },
  "recommendations": [
    {
      "priority": "high",
      "title": "Add a canonical tag",
      "description": "...",
      "effort": "easy",
      "impact": "medium"
    }
  ]
}
```

### Interactive docs

Visit [http://localhost:8000/docs](http://localhost:8000/docs) for the Swagger UI.

## Deploy to Railway

1. Push to a GitHub repo
2. New Project on [railway.app](https://railway.app) → Deploy from GitHub
3. Add environment variable: `OPENAI_API_KEY`
4. Railway auto-detects Python and runs `python main.py`

Or add a `Procfile`:
```
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

## Project Structure

```
08-seo-audit-tool/
├── main.py                 # FastAPI app + routes
├── auditor.py              # SEO check logic (httpx + BeautifulSoup4)
├── ai_recommendations.py   # GPT-4o-mini recommendation generation
├── models.py               # Pydantic data models
├── static/
│   └── index.html          # Single-file dark-mode frontend
├── requirements.txt
├── .env.example
└── README.md
```

## License

MIT
