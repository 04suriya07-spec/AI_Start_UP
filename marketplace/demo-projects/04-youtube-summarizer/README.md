# YouTube Video Summarizer

Turn any YouTube video into a structured summary with TL;DR, key points, main takeaways, and notable quotes — in seconds. Built with FastAPI, GPT-4o-mini, and youtube-transcript-api.

## Features
- Extracts transcript automatically (no YouTube API key needed)
- Handles long videos by chunking transcripts
- Structured JSON output: TL;DR, key points, takeaways, quotes
- Beautiful HTML report with print/PDF export
- REST API (GET + POST batch)
- CLI for terminal use

## Install

```bash
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your OpenAI API key
```

## Usage

### CLI

```bash
# Summarize a video (JSON output)
python main.py summarize "https://youtu.be/dQw4w9WgXcQ"

# Human-readable text output
python main.py summarize "https://youtu.be/dQw4w9WgXcQ" --output text

# Save JSON to file
python main.py summarize "https://youtu.be/dQw4w9WgXcQ" --save

# Start the API server via CLI
python main.py serve
```

### API Server

```bash
uvicorn main:app --reload
# or
python main.py serve
```

**Endpoints:**

```
GET  /summarize?url=YOUTUBE_URL           # JSON summary
GET  /summarize?url=YOUTUBE_URL&format=html  # HTML report
POST /batch  { "urls": ["url1", "url2"] }  # Batch (max 10)
GET  /docs                                 # Swagger UI
```

**Example curl:**
```bash
curl "http://localhost:8000/summarize?url=https://youtu.be/dQw4w9WgXcQ"
```

**Example response:**
```json
{
  "video_id": "dQw4w9WgXcQ",
  "url": "https://youtu.be/dQw4w9WgXcQ",
  "transcript_length": 4521,
  "tldr": "The video is a classic 1987 music video...",
  "key_points": [
    "The song was released in 1987 by Rick Astley",
    "..."
  ],
  "main_takeaways": [
    "Never give up on love",
    "..."
  ],
  "notable_quotes": [
    "Never gonna give you up, never gonna let you down"
  ]
}
```

## File Structure

```
summarizer.py       # Core logic: transcript fetch, chunking, AI summary
main.py             # FastAPI app + Click CLI
templates/
  report.html       # Jinja2 HTML report template
requirements.txt
.env.example
```

## Cost Estimate

Using GPT-4o-mini:

| Video Length | Approx. Cost |
|---|---|
| < 10 min | ~$0.001 |
| 10–30 min | ~$0.003 |
| 30–60 min | ~$0.006 |
| 1–2 hours | ~$0.012 |

1,000 video summaries ≈ $1–5 depending on video length.

## Limitations
- Videos must have captions enabled (auto-generated or manual)
- No support for live streams
- Non-English videos may produce lower-quality summaries

## Deployment

```bash
# Deploy to Railway
railway init
railway up

# Or deploy to Render
# Set start command: uvicorn main:app --host 0.0.0.0 --port $PORT
```

## Tech Stack
- FastAPI + Uvicorn
- OpenAI GPT-4o-mini (JSON mode)
- youtube-transcript-api
- Jinja2 templates
- Click CLI
