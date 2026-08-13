"""
Export scraped leads to CSV, JSON, or Notion.
"""
from __future__ import annotations
import json
import logging
import os
from pathlib import Path

import pandas as pd
from notion_client import Client

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# CSV
# ---------------------------------------------------------------------------

def to_csv(leads: list[dict], filename: str = "leads.csv") -> str:
    """Export leads to a CSV file. Returns the absolute path of the file."""
    df = pd.DataFrame(leads)

    # Flatten list fields to semicolon-separated strings for CSV compatibility
    for col in df.columns:
        df[col] = df[col].apply(
            lambda v: "; ".join(v) if isinstance(v, list) else v
        )

    path = Path(filename).resolve()
    df.to_csv(path, index=False, encoding="utf-8-sig")
    logger.info("Exported %d leads to CSV: %s", len(leads), path)
    return str(path)


# ---------------------------------------------------------------------------
# JSON
# ---------------------------------------------------------------------------

def to_json(leads: list[dict], filename: str = "leads.json") -> str:
    """Export leads to a JSON file with pretty formatting. Returns the file path."""
    path = Path(filename).resolve()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(leads, f, indent=2, ensure_ascii=False)
    logger.info("Exported %d leads to JSON: %s", len(leads), path)
    return str(path)


# ---------------------------------------------------------------------------
# Notion
# ---------------------------------------------------------------------------

def to_notion(leads: list[dict]) -> int:
    """
    Push leads to a Notion database.
    Requires NOTION_TOKEN and NOTION_DATABASE_ID environment variables.

    Expected Notion database properties:
        Name           (title)
        Title          (rich_text)
        Company        (rich_text)
        Email          (email)
        LinkedIn URL   (url)
        Location       (rich_text)
        Pain Points    (rich_text)
        Outreach Angle (rich_text)
        Opener         (rich_text)
        Company Size   (select: small / medium / large)
        Connection     (rich_text)

    Returns the number of successfully created pages.
    """
    token = os.getenv("NOTION_TOKEN")
    database_id = os.getenv("NOTION_DATABASE_ID")

    if not token or not database_id:
        raise ValueError(
            "NOTION_TOKEN and NOTION_DATABASE_ID must be set in environment variables."
        )

    notion = Client(auth=token)
    created = 0

    for lead in leads:
        pain_points = lead.get("likely_pain_points", [])
        pain_str = "; ".join(pain_points) if isinstance(pain_points, list) else str(pain_points)

        properties: dict = {
            "Name": {
                "title": [{"text": {"content": lead.get("name", "")[:100]}}]
            },
            "Title": {
                "rich_text": [{"text": {"content": lead.get("headline", "")[:2000]}}]
            },
            "Company": {
                "rich_text": [{"text": {"content": lead.get("company", "")[:2000]}}]
            },
            "Location": {
                "rich_text": [{"text": {"content": lead.get("location", "")[:2000]}}]
            },
            "Connection": {
                "rich_text": [{"text": {"content": lead.get("connection_degree", "")[:100]}}]
            },
            "Pain Points": {
                "rich_text": [{"text": {"content": pain_str[:2000]}}]
            },
            "Outreach Angle": {
                "rich_text": [{"text": {"content": lead.get("outreach_angle", "")[:2000]}}]
            },
            "Opener": {
                "rich_text": [{"text": {"content": lead.get("personalized_opener", "")[:2000]}}]
            },
        }

        # Optional fields (only add if value exists to avoid Notion property errors)
        email = lead.get("email", "").strip()
        if email:
            properties["Email"] = {"email": email}

        profile_url = lead.get("profile_url", "").strip()
        if profile_url:
            properties["LinkedIn URL"] = {"url": profile_url}

        company_size = lead.get("estimated_company_size", "medium")
        if company_size in ("small", "medium", "large"):
            properties["Company Size"] = {"select": {"name": company_size}}

        try:
            notion.pages.create(
                parent={"database_id": database_id},
                properties=properties,
            )
            created += 1
            logger.info("Notion: created page for %s", lead.get("name", "?"))
        except Exception as exc:
            logger.error("Notion: failed to create page for %s: %s", lead.get("name", "?"), exc)

    logger.info("Notion export complete: %d/%d pages created.", created, len(leads))
    return created
