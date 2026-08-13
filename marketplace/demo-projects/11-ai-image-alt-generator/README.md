# AI Image Alt Text Generator

Automatically generate SEO-optimized, accessibility-compliant alt text for images using GPT-4o-mini Vision. Three usage modes: CLI, FastAPI server, or WordPress bulk sync.

## What It Does

- Generates concise alt text under 125 characters (WCAG compliant)
- No "image of" prefix — follows accessibility best practices
- Includes relevant keywords naturally for SEO
- Bulk processes entire WordPress media libraries
- Batch processes folders of local images
- REST API for integration into any workflow

## Setup

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your OpenAI API key
```

### 3. Get your OpenAI API key
Visit [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

---

## Usage Mode 1: CLI

### Single image from URL
```bash
python cli.py url https://example.com/product-photo.jpg
python cli.py url https://example.com/photo.jpg --context "blue running shoes product page"
```

### Process a folder of images
```bash
python cli.py folder ./images
python cli.py folder ./images --output my-alt-texts.json --context "e-commerce product photos"
```
Output is saved to `alt-texts.json` by default.

### WordPress sync
```bash
python cli.py wordpress
python cli.py wordpress --dry-run   # Preview without updating
```

---

## Usage Mode 2: FastAPI Server

```bash
uvicorn main:app --reload
# Open http://localhost:8000 for the test UI
# Open http://localhost:8000/docs for interactive API docs
```

### API Endpoints

**Generate single alt text:**
```bash
curl -X POST http://localhost:8000/generate \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://example.com/photo.jpg", "context": "product photo"}'
```

**Batch generate:**
```bash
curl -X POST http://localhost:8000/batch \
  -H "Content-Type: application/json" \
  -d '{"images": [{"url": "https://example.com/1.jpg"}, {"url": "https://example.com/2.jpg"}]}'
```

**WordPress sync via API:**
```bash
curl -X POST http://localhost:8000/wordpress/sync
curl -X POST "http://localhost:8000/wordpress/sync?dry_run=true"
```

---

## Usage Mode 3: WordPress Bulk Sync

### Setting Up WordPress App Password

1. Log into WordPress Admin
2. Go to **Users → Profile**
3. Scroll to **Application Passwords**
4. Enter name "Alt Text Generator" → click **Add New Application Password**
5. Copy the generated password (spaces don't matter)

### Configure .env
```
WP_URL=https://yoursite.com
WP_USERNAME=your_admin_username
WP_APP_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
```

### Run sync
```bash
python cli.py wordpress --dry-run   # Safe preview first
python cli.py wordpress             # Live update
```

---

## Cost Estimate

Using **gpt-4o-mini** (vision):
- ~$0.001 per image (approximately)
- 1,000 images ≈ **$1.00**
- 10,000 images ≈ **$10.00**

This makes it extremely cost-effective for large WordPress media libraries.

---

## Batch Processing Tips

1. **Start with dry-run**: Always use `--dry-run` first to preview results
2. **Add context**: Providing context (product names, page topics) significantly improves quality
3. **Rate limiting**: Default is 3 concurrent requests. Increase for large batches if your API tier allows
4. **Review high-traffic images manually**: AI alt text is great for bulk, but manually review hero images
5. **Re-run periodically**: New uploads won't have alt text — schedule weekly runs

---

## Integration with CI/CD

Add to your deployment pipeline to auto-generate alt text for new uploads:

```python
from generator import AltTextGenerator

generator = AltTextGenerator()
alt = generator.generate_alt_text(
    image_url="https://cdn.example.com/new-upload.jpg",
    context="blog post about Python programming"
)
# Save alt to your CMS/database
```

---

## Files

| File | Description |
|------|-------------|
| `generator.py` | Core OpenAI Vision API wrapper |
| `wordpress_sync.py` | WordPress REST API integration |
| `cli.py` | Command-line interface |
| `main.py` | FastAPI REST server |
