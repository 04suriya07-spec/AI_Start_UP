# LinkedIn Lead Scraper

A Playwright-based CLI tool that scrapes LinkedIn people search results, enriches leads with AI-generated insights (via GPT-4o-mini), and exports to CSV, JSON, or Notion.

---

## Ethical Use Notice

- Use only for lawful B2B prospecting purposes.
- Respect LinkedIn's Terms of Service and your local privacy laws (GDPR, CCPA, etc.).
- Do not scrape personal data at scale without a legitimate legal basis.
- Built-in polite delays (2–5s per page) minimize server load.
- This tool is provided for educational and legitimate business use only.

---

## Features

- Search LinkedIn people by any keyword query
- Extracts: name, headline, company, location, profile URL, connection degree
- AI enrichment: pain points, outreach angle, personalized email opener, company size estimate
- Export to CSV, JSON, or Notion database
- Persistent browser profile — log in once, run headlessly forever
- Clean CLI with progress bars and summary table

---

## Setup

### 1. Install dependencies

```bash
cd 10-linkedin-lead-scraper
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Install Playwright browser

```bash
playwright install chromium
```

### 3. Configure environment

```bash
cp .env.example .env
# Add your OPENAI_API_KEY
# Add NOTION_TOKEN and NOTION_DATABASE_ID if using Notion export
```

### 4. Log into LinkedIn (first time only)

```bash
python main.py "test query" --no-headless --limit 1
```

A visible browser window will open. Log into LinkedIn normally. After logging in, close the browser. Your session is saved to `./browser_profile` and will be reused automatically.

---

## CLI Usage

```bash
python main.py SEARCH_QUERY [OPTIONS]
```

### Options

| Flag | Default | Description |
|------|---------|-------------|
| `--limit N` | 20 | Number of leads to scrape |
| `--enrich` | off | Add AI insights (GPT-4o-mini) |
| `--no-enrich` | on | Skip AI enrichment |
| `--output FILE` | leads.csv | Output file (.csv or .json) |
| `--notion` | off | Export to Notion database |
| `--no-headless` | off | Open visible browser (for login) |

### Examples

```bash
# Scrape 20 leads
python main.py "machine learning engineer San Francisco"

# Scrape 50 leads with AI enrichment
python main.py "VP Sales SaaS" --limit 50 --enrich

# Scrape and export to JSON
python main.py "founder fintech London" --limit 15 --output leads.json

# Full pipeline: scrape + enrich + export to Notion
python main.py "marketing director B2B" --limit 30 --enrich --notion

# Visible browser (first-time login)
python main.py "test" --no-headless --limit 2
```

---

## AI Enrichment Fields

When you use `--enrich`, each lead gets these additional fields:

| Field | Description |
|-------|-------------|
| `likely_pain_points` | 2–3 business challenges based on their role |
| `outreach_angle` | Best approach for cold outreach |
| `personalized_opener` | One-sentence personalized email opener |
| `estimated_company_size` | small / medium / large |

---

## Notion Integration Setup

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations) and create a new integration
2. Copy the **Internal Integration Token** → set as `NOTION_TOKEN` in `.env`
3. Create a Notion database with these properties:
   - `Name` (Title)
   - `Title` (Text)
   - `Company` (Text)
   - `Email` (Email)
   - `LinkedIn URL` (URL)
   - `Location` (Text)
   - `Pain Points` (Text)
   - `Outreach Angle` (Text)
   - `Opener` (Text)
   - `Company Size` (Select: small, medium, large)
   - `Connection` (Text)
4. Share the database with your integration (click Share → invite your integration)
5. Copy the database ID from the URL: `notion.so/<workspace>/<DATABASE_ID>?v=...`
6. Set `NOTION_DATABASE_ID` in `.env`

---

## Rate Limits & Best Practices

- Default delay: 2–5 seconds per page (randomized)
- Recommended: scrape max 100 leads per session
- Don't run multiple sessions simultaneously
- Use the enrichment rate limiter (built-in): max 20 OpenAI calls/minute

---

## Project Structure

```
10-linkedin-lead-scraper/
├── main.py          # Click CLI entry point
├── scraper.py       # Playwright LinkedIn scraper
├── enricher.py      # GPT-4o-mini AI enrichment
├── exporter.py      # CSV / JSON / Notion export
├── requirements.txt
├── .env.example
└── README.md
```

---

## License

MIT
