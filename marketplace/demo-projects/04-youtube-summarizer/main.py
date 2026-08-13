"""
YouTube Summarizer — FastAPI app + Click CLI
Run API:  uvicorn main:app --reload
Run CLI:  python main.py summarize "https://youtu.be/VIDEO_ID"
"""

import sys
import json
import asyncio
from typing import Optional
from pathlib import Path

import click
import uvicorn
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from jinja2 import Environment, FileSystemLoader
from dotenv import load_dotenv

from summarizer import summarize_video, extract_video_id

load_dotenv()

# --- FastAPI App ---

app = FastAPI(
    title="YouTube Summarizer API",
    description="Summarize any YouTube video into structured key points and takeaways.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Jinja2 template environment
templates_dir = Path(__file__).parent / "templates"
jinja_env = Environment(loader=FileSystemLoader(str(templates_dir)))


class BatchRequest(BaseModel):
    urls: list[str]


@app.get("/", response_class=HTMLResponse)
async def root():
    """Simple landing page."""
    return """
    <!DOCTYPE html>
    <html>
    <head><title>YouTube Summarizer</title>
    <style>
      body { font-family: system-ui; max-width: 640px; margin: 60px auto; padding: 0 24px; color: #111; }
      code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 14px; }
      a { color: #4f46e5; }
      .endpoint { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 12px 0; }
    </style>
    </head>
    <body>
      <h1>YouTube Summarizer API</h1>
      <p>Summarize any YouTube video in seconds using GPT-4o-mini.</p>

      <div class="endpoint">
        <strong>GET</strong> <code>/summarize?url=YOUTUBE_URL</code><br/>
        <small>Returns JSON summary. Add <code>&format=html</code> for rendered report.</small>
      </div>

      <div class="endpoint">
        <strong>POST</strong> <code>/batch</code><br/>
        <small>Body: <code>{"urls": ["url1", "url2"]}</code> — summarize multiple videos</small>
      </div>

      <p><a href="/docs">View full API docs (Swagger UI)</a></p>
    </body>
    </html>
    """


@app.get("/summarize")
async def summarize(
    url: str = Query(..., description="YouTube video URL"),
    format: Optional[str] = Query(None, description="Set to 'html' for rendered report"),
):
    """
    Summarize a single YouTube video.
    Returns JSON by default, or an HTML report if format=html.
    """
    try:
        result = summarize_video(url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")

    if format == "html":
        try:
            template = jinja_env.get_template("report.html")
            html = template.render(**result)
            return HTMLResponse(content=html)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Template render failed: {str(e)}")

    return JSONResponse(content=result)


@app.post("/batch")
async def batch_summarize(request: BatchRequest):
    """
    Summarize multiple YouTube videos.
    Returns a list of results (or error objects for failed URLs).
    """
    if len(request.urls) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 URLs per batch request.")

    results = []
    for url in request.urls:
        try:
            result = summarize_video(url)
            results.append({"status": "success", **result})
        except Exception as e:
            results.append({"status": "error", "url": url, "error": str(e)})

    return JSONResponse(content={"results": results, "count": len(results)})


@app.get("/health")
async def health():
    return {"status": "ok"}


# --- Click CLI ---

@click.group()
def cli():
    """YouTube Summarizer CLI"""
    pass


@cli.command()
@click.argument("url")
@click.option("--output", "-o", default="json", type=click.Choice(["json", "text"]), help="Output format")
@click.option("--save", "-s", is_flag=True, help="Save result to a .json file")
def summarize_cmd(url: str, output: str, save: bool):
    """Summarize a YouTube video from the command line.

    \b
    Examples:
      python main.py summarize "https://youtu.be/dQw4w9WgXcQ"
      python main.py summarize "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --output text
      python main.py summarize "https://youtu.be/dQw4w9WgXcQ" --save
    """
    click.echo(f"Fetching transcript for: {url}")

    try:
        result = summarize_video(url)
    except ValueError as e:
        click.echo(f"Error: {e}", err=True)
        sys.exit(1)
    except Exception as e:
        click.echo(f"Unexpected error: {e}", err=True)
        sys.exit(1)

    if output == "json":
        formatted = json.dumps(result, indent=2)
        click.echo(formatted)
    else:
        click.echo(f"\n{'='*60}")
        click.echo(f"VIDEO: {result['url']}")
        click.echo(f"{'='*60}\n")
        click.echo(f"TL;DR:\n{result['tldr']}\n")

        click.echo("KEY POINTS:")
        for i, point in enumerate(result["key_points"], 1):
            click.echo(f"  {i}. {point}")

        click.echo("\nMAIN TAKEAWAYS:")
        for takeaway in result["main_takeaways"]:
            click.echo(f"  - {takeaway}")

        if result["notable_quotes"]:
            click.echo("\nNOTABLE QUOTES:")
            for quote in result["notable_quotes"]:
                click.echo(f'  "{quote}"')

    if save:
        video_id = result.get("video_id", "video")
        filename = f"summary_{video_id}.json"
        with open(filename, "w") as f:
            json.dump(result, f, indent=2)
        click.echo(f"\nSaved to: {filename}")


@cli.command()
def serve():
    """Start the API server."""
    click.echo("Starting YouTube Summarizer API on http://localhost:8000")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


# Entry point — supports both CLI and direct uvicorn execution
if __name__ == "__main__":
    # If called with arguments, run CLI
    if len(sys.argv) > 1:
        cli()
    else:
        # No arguments — start the server
        uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
