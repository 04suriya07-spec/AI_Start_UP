"""
FastAPI SEO Audit Tool — entry point.
"""
from __future__ import annotations
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl

from auditor import SEOAuditor
from ai_recommendations import generate_recommendations
from models import FullReport

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="SEO Audit Tool",
    description="Automated SEO audits with AI-powered recommendations",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "static"
if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

auditor = SEOAuditor()


# ---------------------------------------------------------------------------
# Request / response models
# ---------------------------------------------------------------------------

class AuditRequest(BaseModel):
    url: str

    def normalized_url(self) -> str:
        url = self.url.strip()
        if not url.startswith(("http://", "https://")):
            url = "https://" + url
        return url


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/", include_in_schema=False)
async def serve_index():
    index_file = STATIC_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"message": "SEO Audit Tool API", "docs": "/docs"}


@app.post("/audit", response_model=FullReport)
async def run_audit(request: AuditRequest):
    """
    Audit a URL and return a full SEO report with AI recommendations.
    """
    url = request.normalized_url()
    logger.info("Starting audit for: %s", url)

    try:
        audit_result = auditor.run_audit(url)
    except Exception as exc:
        logger.error("Audit failed for %s: %s", url, exc)
        raise HTTPException(
            status_code=422,
            detail=f"Could not fetch or audit the URL: {exc}",
        )

    logger.info("Audit complete for %s — score: %d", url, audit_result.score)

    recommendations = generate_recommendations(audit_result)
    logger.info("Generated %d recommendations.", len(recommendations))

    return FullReport(audit=audit_result, recommendations=recommendations)


@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
