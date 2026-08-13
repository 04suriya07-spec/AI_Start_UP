"""
AI enrichment for LinkedIn leads using GPT-4o-mini.
Generates pain points, outreach angles, and personalized openers.
"""
from __future__ import annotations
import json
import logging
import os
import time
from typing import Optional

from openai import OpenAI

logger = logging.getLogger(__name__)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Rate limiting: max requests per minute
REQUESTS_PER_MINUTE = 20
_request_times: list[float] = []


def _rate_limit() -> None:
    """Simple in-process rate limiter for OpenAI calls."""
    global _request_times
    now = time.time()
    # Keep only timestamps from the last 60 seconds
    _request_times = [t for t in _request_times if now - t < 60]
    if len(_request_times) >= REQUESTS_PER_MINUTE:
        sleep_for = 60 - (now - _request_times[0]) + 0.5
        logger.info("Rate limit: sleeping %.1f seconds...", sleep_for)
        time.sleep(sleep_for)
    _request_times.append(time.time())


def enrich_lead(lead: dict) -> dict:
    """
    Enrich a single lead dict with AI-generated insights.

    Adds these keys to the lead:
        likely_pain_points     : list[str] — 2–3 pain points based on title/company
        outreach_angle         : str       — best cold-outreach approach
        personalized_opener    : str       — one-sentence personalised email opener
        estimated_company_size : str       — small / medium / large
    """
    _rate_limit()

    name = lead.get("name", "")
    headline = lead.get("headline", "")
    company = lead.get("company", "")
    location = lead.get("location", "")
    about = lead.get("about", "")

    prompt = f"""You are an expert B2B sales strategist. Based on the following LinkedIn profile data, generate insights for cold outreach.

Profile:
- Name: {name}
- Title/Headline: {headline}
- Company: {company}
- Location: {location}
- About: {about or "Not available"}

Return ONLY valid JSON (no markdown):
{{
  "likely_pain_points": ["pain point 1", "pain point 2", "pain point 3"],
  "outreach_angle": "A 1–2 sentence description of the best approach for cold outreach to this person",
  "personalized_opener": "One sentence personalized email opener that references something specific about them",
  "estimated_company_size": "small" | "medium" | "large"
}}

Rules:
- likely_pain_points: 2–3 realistic business pain points based on their role and industry
- outreach_angle: tailored to their seniority and function — what would resonate with them
- personalized_opener: reference their role, company, or location naturally; do NOT be generic
- estimated_company_size: infer from company name/type if possible, otherwise default to "medium"
"""

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.6,
            max_tokens=350,
            response_format={"type": "json_object"},
        )
        raw = completion.choices[0].message.content or "{}"
        data = json.loads(raw)

        return {
            **lead,
            "likely_pain_points": data.get("likely_pain_points", []),
            "outreach_angle": data.get("outreach_angle", ""),
            "personalized_opener": data.get("personalized_opener", ""),
            "estimated_company_size": data.get("estimated_company_size", "medium"),
        }
    except Exception as exc:
        logger.error("Enrichment failed for %s: %s", name, exc)
        return {
            **lead,
            "likely_pain_points": [],
            "outreach_angle": "",
            "personalized_opener": "",
            "estimated_company_size": "medium",
        }


def enrich_batch(leads: list[dict], progress_callback=None) -> list[dict]:
    """
    Enrich a list of leads with AI insights.

    Args:
        leads:             List of lead dicts.
        progress_callback: Optional callable(current, total) for progress reporting.
    """
    enriched = []
    total = len(leads)

    for i, lead in enumerate(leads):
        logger.info("Enriching lead %d/%d: %s", i + 1, total, lead.get("name", "?"))
        enriched.append(enrich_lead(lead))
        if progress_callback:
            progress_callback(i + 1, total)

    return enriched
