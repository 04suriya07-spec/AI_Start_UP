"""
FastAPI server for AI Customer Support Bot.
Run: uvicorn main:app --reload
"""

import os
import xml.etree.ElementTree as ET
from typing import Optional
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
import httpx
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="AI Customer Support Bot",
    description="RAG-powered customer support chatbot with knowledge base ingestion",
    version="1.0.0",
)

# Lazy-load KB and chatbot to avoid startup errors if deps aren't installed
_kb = None
_chatbot = None


def get_kb():
    global _kb
    if _kb is None:
        from knowledge_base import KnowledgeBase
        _kb = KnowledgeBase()
    return _kb


def get_chatbot():
    global _chatbot
    if _chatbot is None:
        from chatbot import Chatbot
        _chatbot = Chatbot(kb=get_kb())
    return _chatbot


# ─── Request/Response Models ──────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    reply: str
    escalate: bool
    sources: list[str]
    session_id: str


class IngestURLRequest(BaseModel):
    url: str


class IngestTextRequest(BaseModel):
    text: str
    source: Optional[str] = ""


class IngestResponse(BaseModel):
    chunks_added: int
    message: str


class SitemapRequest(BaseModel):
    sitemap_url: str
    max_pages: int = 50


class KBStatsResponse(BaseModel):
    total_chunks: int
    faiss_vectors: int
    sources: list[str]


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/", response_class=HTMLResponse)
async def root():
    """Returns the main page with embedded chat widget."""
    company_name = os.getenv("COMPANY_NAME", "Support Bot")
    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{company_name}</title>
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
               background: #f0f4f8; min-height: 100vh; display: flex; align-items: center;
               justify-content: center; padding: 2rem; }}
        .hero {{ text-align: center; max-width: 600px; }}
        h1 {{ font-size: 2rem; color: #1a202c; margin-bottom: 1rem; }}
        p {{ color: #718096; margin-bottom: 1.5rem; font-size: 1.1rem; }}
        .demo-note {{ background: #ebf8ff; border: 1px solid #bee3f8; border-radius: 8px;
                     padding: 1rem; color: #2b6cb0; font-size: 14px; }}
        .api-links {{ margin-top: 2rem; }}
        .api-links a {{ display: inline-block; margin: 0.5rem; padding: 0.5rem 1rem;
                       background: #667eea; color: white; border-radius: 8px; text-decoration: none; }}
    </style>
</head>
<body>
    <div class="hero">
        <h1>🤖 {company_name} Support Bot</h1>
        <p>AI-powered customer support with RAG knowledge base. The chat widget is loaded below.</p>
        <div class="demo-note">
            <strong>Demo Mode:</strong> Use the chat bubble in the bottom-right corner to test the bot.
            Ingest your knowledge base first via the API.
        </div>
        <div class="api-links">
            <a href="/docs">API Docs</a>
            <a href="/kb/stats">KB Stats</a>
        </div>
    </div>

    <!-- Chat Widget -->
    <script>
        window.CHATBOT_URL = window.location.origin;
        window.CHATBOT_COMPANY = "{company_name}";
    </script>
    <link rel="stylesheet" href="/widget/chat.css" onerror="this.onerror=null">
    <script src="/widget/chat.js" onerror="
        // Inline fallback widget if external files not found
        loadInlineWidget();
    "></script>
    <script>
        function loadInlineWidget() {{
            // The full widget is in widget/chat.html — serve it as an iframe or include inline
            const iframe = document.createElement('iframe');
            iframe.src = '/widget';
            iframe.style.cssText = 'position:fixed;bottom:0;right:0;width:400px;height:600px;border:none;z-index:9999;';
            document.body.appendChild(iframe);
        }}
    </script>
</body>
</html>
"""


@app.get("/widget", response_class=HTMLResponse)
async def widget():
    """Serve the chat widget HTML."""
    try:
        with open("widget/chat.html", "r") as f:
            return f.read()
    except FileNotFoundError:
        return "<p>Widget not found. See widget/chat.html</p>"


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Send a message and receive a response.
    Creates a new session if session_id hasn't been seen before.
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    try:
        chatbot = get_chatbot()
        result = chatbot.chat(
            session_id=request.session_id,
            user_message=request.message,
        )
        return ChatResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/sessions/{session_id}")
async def get_session(session_id: str):
    """Get full chat history for a session."""
    chatbot = get_chatbot()
    history = chatbot.get_session_history(session_id)
    return {"session_id": session_id, "messages": history}


@app.delete("/sessions/{session_id}")
async def clear_session(session_id: str):
    """Clear chat history for a session."""
    chatbot = get_chatbot()
    chatbot.clear_session(session_id)
    return {"message": f"Session {session_id} cleared"}


@app.post("/ingest/url", response_model=IngestResponse)
async def ingest_url(request: IngestURLRequest):
    """Ingest a URL into the knowledge base."""
    try:
        kb = get_kb()
        chunks = kb.add_url(request.url)
        return IngestResponse(
            chunks_added=chunks,
            message=f"Successfully ingested {chunks} chunks from {request.url}",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ingest/text", response_model=IngestResponse)
async def ingest_text(request: IngestTextRequest):
    """Ingest text directly into the knowledge base."""
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        kb = get_kb()
        chunks = kb.add_text(request.text, source=request.source or "")
        return IngestResponse(
            chunks_added=chunks,
            message=f"Successfully ingested {chunks} chunks",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ingest/sitemap")
async def ingest_sitemap(
    request: SitemapRequest, background_tasks: BackgroundTasks
):
    """
    Ingest all pages from a sitemap URL.
    Runs in background — returns immediately with a job ID.
    """
    def _process_sitemap(sitemap_url: str, max_pages: int):
        kb = get_kb()
        try:
            with httpx.Client(timeout=30) as client:
                resp = client.get(sitemap_url)
                resp.raise_for_status()
        except Exception as e:
            print(f"Failed to fetch sitemap: {e}")
            return

        # Parse sitemap XML
        try:
            root = ET.fromstring(resp.text)
        except ET.ParseError as e:
            print(f"Failed to parse sitemap XML: {e}")
            return

        # Handle both <urlset> and <sitemapindex>
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = [
            elem.text
            for elem in root.findall(".//sm:loc", ns)
            if elem.text
        ]

        processed = 0
        for url in urls[:max_pages]:
            try:
                added = kb.add_url(url)
                print(f"Ingested {url}: {added} chunks")
                processed += 1
            except Exception as e:
                print(f"Failed to ingest {url}: {e}")

        print(f"Sitemap ingestion complete: {processed}/{len(urls)} pages processed")

    background_tasks.add_task(_process_sitemap, request.sitemap_url, request.max_pages)

    return {
        "message": f"Sitemap ingestion started for {request.sitemap_url}",
        "max_pages": request.max_pages,
        "status": "processing",
    }


@app.get("/kb/stats", response_model=KBStatsResponse)
async def kb_stats():
    """Get knowledge base statistics."""
    kb = get_kb()
    stats = kb.get_stats()
    return KBStatsResponse(**stats)


@app.delete("/kb")
async def clear_kb():
    """Clear the entire knowledge base (use with caution)."""
    import os
    from knowledge_base import INDEX_PATH, METADATA_DB
    import faiss

    for path in [INDEX_PATH, METADATA_DB]:
        if os.path.exists(path):
            os.remove(path)

    # Reset global instances
    global _kb, _chatbot
    _kb = None
    _chatbot = None

    return {"message": "Knowledge base cleared"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
