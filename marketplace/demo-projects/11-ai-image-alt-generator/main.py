"""
FastAPI server for AI Image Alt Text Generator
Run: uvicorn main:app --reload
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="AI Image Alt Text Generator",
    description="Generate SEO-optimized alt text for images using GPT-4o-mini Vision",
    version="1.0.0",
)


# ─── Request/Response Models ──────────────────────────────────────────────────

class GenerateRequest(BaseModel):
    image_url: Optional[str] = None
    base64: Optional[str] = None
    context: Optional[str] = ""


class GenerateResponse(BaseModel):
    alt_text: str
    char_count: int


class BatchImageItem(BaseModel):
    url: Optional[str] = None
    base64: Optional[str] = None
    context: Optional[str] = ""


class BatchRequest(BaseModel):
    images: list[BatchImageItem]


class BatchResultItem(BaseModel):
    url: Optional[str]
    alt_text: str
    char_count: int


class BatchResponse(BaseModel):
    results: list[BatchResultItem]
    total: int
    successful: int


class WordPressSyncResponse(BaseModel):
    total: int
    updated: int
    failed: int
    skipped: int
    message: str


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/", response_class=HTMLResponse)
async def root():
    """Simple HTML test form."""
    return """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Image Alt Text Generator</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
               background: #f0f4f8; min-height: 100vh; padding: 2rem; }
        .container { max-width: 700px; margin: 0 auto; background: white;
                     border-radius: 12px; padding: 2rem; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        h1 { color: #1a202c; margin-bottom: 0.5rem; }
        p { color: #718096; margin-bottom: 1.5rem; }
        label { display: block; font-weight: 600; color: #2d3748; margin-bottom: 0.4rem; }
        input, textarea { width: 100%; padding: 0.75rem; border: 2px solid #e2e8f0;
                          border-radius: 8px; font-size: 14px; margin-bottom: 1rem;
                          transition: border-color 0.2s; }
        input:focus, textarea:focus { outline: none; border-color: #667eea; }
        button { background: linear-gradient(135deg, #667eea, #764ba2); color: white;
                 border: none; padding: 0.75rem 2rem; border-radius: 8px; font-size: 16px;
                 font-weight: 600; cursor: pointer; width: 100%; transition: opacity 0.2s; }
        button:hover { opacity: 0.9; }
        #result { margin-top: 1.5rem; padding: 1rem; background: #f7fafc;
                  border-radius: 8px; border-left: 4px solid #667eea; display: none; }
        #result h3 { color: #2d3748; margin-bottom: 0.5rem; }
        #alt-text { font-size: 16px; color: #1a202c; font-weight: 500; }
        #char-count { font-size: 12px; color: #718096; margin-top: 0.25rem; }
        .api-info { margin-top: 2rem; padding: 1rem; background: #ebf8ff; border-radius: 8px; }
        .api-info h3 { color: #2b6cb0; margin-bottom: 0.5rem; }
        .api-info code { font-family: monospace; background: #bee3f8; padding: 0.1rem 0.3rem;
                         border-radius: 4px; font-size: 13px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🖼️ AI Image Alt Text Generator</h1>
        <p>Generate SEO-optimized alt text for any image using GPT-4o-mini Vision.</p>

        <label for="imageUrl">Image URL</label>
        <input type="url" id="imageUrl" placeholder="https://example.com/image.jpg">

        <label for="context">Context (optional)</label>
        <input type="text" id="context" placeholder="e.g., product photo for blue running shoes">

        <button onclick="generateAlt()">✨ Generate Alt Text</button>

        <div id="result">
            <h3>Generated Alt Text</h3>
            <div id="alt-text"></div>
            <div id="char-count"></div>
        </div>

        <div class="api-info">
            <h3>API Endpoints</h3>
            <p><code>POST /generate</code> — Single image</p>
            <p><code>POST /batch</code> — Multiple images</p>
            <p><code>POST /wordpress/sync</code> — Sync WordPress media</p>
            <p style="margin-top:0.5rem;"><a href="/docs">📖 Interactive API Docs</a></p>
        </div>
    </div>

    <script>
        async function generateAlt() {
            const imageUrl = document.getElementById('imageUrl').value;
            const context = document.getElementById('context').value;

            if (!imageUrl) { alert('Please enter an image URL'); return; }

            const btn = document.querySelector('button');
            btn.textContent = 'Generating...';
            btn.disabled = true;

            try {
                const resp = await fetch('/generate', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ image_url: imageUrl, context })
                });
                const data = await resp.json();

                document.getElementById('alt-text').textContent = data.alt_text;
                document.getElementById('char-count').textContent = `${data.char_count} characters`;
                document.getElementById('result').style.display = 'block';
            } catch (e) {
                alert('Error: ' + e.message);
            } finally {
                btn.textContent = '✨ Generate Alt Text';
                btn.disabled = false;
            }
        }
    </script>
</body>
</html>
"""


@app.post("/generate", response_model=GenerateResponse)
async def generate_alt_text(request: GenerateRequest):
    """
    Generate alt text for a single image.
    Provide either image_url or base64 (not both required).
    """
    if not request.image_url and not request.base64:
        raise HTTPException(
            status_code=400,
            detail="Either image_url or base64 must be provided."
        )

    try:
        from generator import AltTextGenerator
        generator = AltTextGenerator()
        alt_text = generator.generate_alt_text(
            image_url=request.image_url,
            base64_data=request.base64,
            context=request.context or "",
        )
        return GenerateResponse(alt_text=alt_text, char_count=len(alt_text))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/batch", response_model=BatchResponse)
async def batch_generate(request: BatchRequest):
    """
    Generate alt text for multiple images concurrently.
    Rate limited to 3 requests/second by default.
    """
    if not request.images:
        raise HTTPException(status_code=400, detail="No images provided.")
    if len(request.images) > 50:
        raise HTTPException(status_code=400, detail="Maximum 50 images per batch.")

    try:
        from generator import AltTextGenerator
        generator = AltTextGenerator()

        images = [
            {
                "url": img.url,
                "base64": img.base64,
                "context": img.context or "",
            }
            for img in request.images
        ]

        alt_texts = await generator.generate_batch(images, rate_limit=3)

        results = []
        successful = 0
        for img, alt_text in zip(request.images, alt_texts):
            results.append(
                BatchResultItem(
                    url=img.url,
                    alt_text=alt_text,
                    char_count=len(alt_text),
                )
            )
            if alt_text:
                successful += 1

        return BatchResponse(
            results=results,
            total=len(results),
            successful=successful,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/wordpress/sync", response_model=WordPressSyncResponse)
async def wordpress_sync(dry_run: bool = False):
    """
    Trigger a full WordPress media library sync.
    Finds all images without alt text, generates alt texts, and updates WordPress.
    """
    wp_url = os.getenv("WP_URL")
    username = os.getenv("WP_USERNAME")
    app_password = os.getenv("WP_APP_PASSWORD")

    if not wp_url or not username or not app_password:
        raise HTTPException(
            status_code=400,
            detail="WordPress credentials not configured. Set WP_URL, WP_USERNAME, WP_APP_PASSWORD in .env"
        )

    try:
        from wordpress_sync import WordPressSyncer
        syncer = WordPressSyncer(wp_url=wp_url, username=username, app_password=app_password)
        stats = syncer.sync_all(dry_run=dry_run)

        return WordPressSyncResponse(
            total=stats["total"],
            updated=stats["updated"],
            failed=stats["failed"],
            skipped=stats["skipped"],
            message=f"Sync {'(dry run) ' if dry_run else ''}complete. "
                    f"{stats['updated']} images updated.",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
