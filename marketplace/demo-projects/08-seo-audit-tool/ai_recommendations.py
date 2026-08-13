"""
Generate AI-powered SEO recommendations using GPT-4o-mini.
"""
from __future__ import annotations
import json
import logging
import os

from openai import OpenAI

from models import AuditResult, Recommendation

logger = logging.getLogger(__name__)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def generate_recommendations(audit: AuditResult) -> list[Recommendation]:
    """
    Analyse failing and warning checks, call GPT-4o-mini, return a list
    of Recommendation objects (5–8 items, ordered by priority).
    """
    # Build a concise summary of the audit for the LLM
    checks_summary = "\n".join(
        f"- [{check.status.upper()}] {check.name}: {check.message}"
        for check in audit.checks
    )

    prompt = f"""You are an expert SEO consultant. Analyse the following SEO audit results and
generate actionable recommendations.

URL: {audit.url}
Overall Score: {audit.score}/100
Page Load Time: {audit.load_time_ms} ms
Word Count: {audit.word_count}

Audit Checks:
{checks_summary}

Generate 5–8 prioritised recommendations. Return ONLY a valid JSON array (no markdown):
[
  {{
    "priority": "high" | "medium" | "low",
    "title": "Short action title (max 60 chars)",
    "description": "Detailed explanation with specific steps to fix the issue (2–4 sentences)",
    "effort": "easy" | "medium" | "hard",
    "impact": "high" | "medium" | "low"
  }}
]

Rules:
- Focus on issues that will have the most impact on search rankings and user experience
- Be specific and actionable — include concrete steps, not vague advice
- Order by a combination of priority + impact
- Only include recommendations relevant to the actual issues found
"""

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=1500,
            response_format={"type": "json_object"},
        )
        raw = completion.choices[0].message.content or "{}"
        parsed = json.loads(raw)

        # Handle { "recommendations": [...] } or bare array
        if isinstance(parsed, list):
            items = parsed
        else:
            items = (
                parsed.get("recommendations")
                or parsed.get("items")
                or list(parsed.values())[0]
                if parsed
                else []
            )

        if not isinstance(items, list):
            raise ValueError("Unexpected JSON shape from AI")

        recommendations = []
        for item in items:
            try:
                recommendations.append(Recommendation(**item))
            except Exception as e:
                logger.warning("Skipping invalid recommendation item: %s — %s", item, e)

        return recommendations

    except Exception as exc:
        logger.error("AI recommendation generation failed: %s", exc)
        # Return a fallback recommendation so the endpoint never returns empty
        return [
            Recommendation(
                priority="high",
                title="Review audit checks manually",
                description=(
                    "The AI recommendation engine encountered an error. "
                    "Please review the failing and warning checks above and address them "
                    "in order of their impact on search ranking."
                ),
                effort="medium",
                impact="high",
            )
        ]
