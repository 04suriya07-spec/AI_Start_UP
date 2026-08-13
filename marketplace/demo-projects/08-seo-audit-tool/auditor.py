"""
Core SEO auditor: fetches a web page and runs a battery of checks.
"""
from __future__ import annotations
import re
import time
import json
import logging
from urllib.parse import urlparse, urljoin

import httpx
from bs4 import BeautifulSoup

from models import AuditCheck, AuditResult

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; SEOAuditBot/1.0; +https://seoaudit.example.com)"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}


class SEOAuditor:
    def __init__(self) -> None:
        self.client = httpx.Client(
            headers=HEADERS,
            follow_redirects=True,
            timeout=15.0,
        )

    # ------------------------------------------------------------------
    # Page fetch
    # ------------------------------------------------------------------

    def fetch_page(self, url: str) -> tuple[str, int, int]:
        """
        Returns (html_content, response_time_ms, status_code).
        Raises httpx.HTTPError on network/HTTP failures.
        """
        start = time.monotonic()
        resp = self.client.get(url)
        elapsed_ms = int((time.monotonic() - start) * 1000)
        resp.raise_for_status()
        return resp.text, elapsed_ms, resp.status_code

    # ------------------------------------------------------------------
    # Individual checks
    # ------------------------------------------------------------------

    def check_title(self, soup: BeautifulSoup) -> AuditCheck:
        tag = soup.find("title")
        if tag is None or not tag.get_text(strip=True):
            return AuditCheck(
                name="Title Tag",
                status="fail",
                value="Missing",
                message="No <title> tag found. This is critical for SEO.",
            )
        text = tag.get_text(strip=True)
        length = len(text)
        if 50 <= length <= 60:
            return AuditCheck(
                name="Title Tag",
                status="pass",
                value=f"{length} characters",
                message=f'Title is within the ideal 50–60 character range: "{text[:80]}"',
            )
        status = "warning"
        if length < 30 or length > 80:
            status = "fail"
        hint = "too short" if length < 50 else "too long"
        return AuditCheck(
            name="Title Tag",
            status=status,
            value=f"{length} characters",
            message=f'Title is {hint} (ideal: 50–60 chars). Current: "{text[:80]}"',
        )

    def check_meta_description(self, soup: BeautifulSoup) -> AuditCheck:
        tag = soup.find("meta", attrs={"name": re.compile(r"^description$", re.I)})
        if tag is None or not tag.get("content", "").strip():
            return AuditCheck(
                name="Meta Description",
                status="fail",
                value="Missing",
                message="No meta description found. Affects CTR in search results.",
            )
        content = tag["content"].strip()
        length = len(content)
        if 120 <= length <= 160:
            return AuditCheck(
                name="Meta Description",
                status="pass",
                value=f"{length} characters",
                message="Meta description is within the ideal 120–160 character range.",
            )
        hint = "too short" if length < 120 else "too long"
        return AuditCheck(
            name="Meta Description",
            status="warning",
            value=f"{length} characters",
            message=f"Meta description is {hint} (ideal: 120–160 chars).",
        )

    def check_headings(self, soup: BeautifulSoup) -> AuditCheck:
        h1_tags = soup.find_all("h1")
        h1_count = len(h1_tags)
        h2_count = len(soup.find_all("h2"))

        if h1_count == 0:
            return AuditCheck(
                name="Heading Structure (H1)",
                status="fail",
                value="0 H1 tags",
                message="No H1 tag found. Every page should have exactly one H1.",
            )
        if h1_count == 1:
            text = h1_tags[0].get_text(strip=True)[:80]
            return AuditCheck(
                name="Heading Structure (H1)",
                status="pass",
                value=f"1 H1, {h2_count} H2(s)",
                message=f'Single H1 found: "{text}". Good heading structure.',
            )
        return AuditCheck(
            name="Heading Structure (H1)",
            status="warning",
            value=f"{h1_count} H1 tags",
            message=f"Multiple H1 tags found ({h1_count}). Best practice is exactly one H1 per page.",
        )

    def check_images(self, soup: BeautifulSoup) -> AuditCheck:
        images = soup.find_all("img")
        total = len(images)
        if total == 0:
            return AuditCheck(
                name="Image Alt Text",
                status="pass",
                value="No images",
                message="No images on this page.",
            )
        with_alt = sum(1 for img in images if img.get("alt", "").strip())
        pct = (with_alt / total) * 100
        if pct == 100:
            return AuditCheck(
                name="Image Alt Text",
                status="pass",
                value=f"{with_alt}/{total} images have alt",
                message="All images have alt text. Great for accessibility and SEO.",
            )
        missing = total - with_alt
        status = "warning" if pct >= 70 else "fail"
        return AuditCheck(
            name="Image Alt Text",
            status=status,
            value=f"{with_alt}/{total} ({pct:.0f}%)",
            message=f"{missing} image(s) are missing alt text.",
        )

    def check_links(self, soup: BeautifulSoup, base_url: str) -> AuditCheck:
        base_domain = urlparse(base_url).netloc
        all_links = soup.find_all("a", href=True)
        internal, external = 0, 0
        for a in all_links:
            href = a["href"].strip()
            if not href or href.startswith("#") or href.startswith("mailto:"):
                continue
            full = urljoin(base_url, href)
            parsed = urlparse(full)
            if parsed.netloc == base_domain:
                internal += 1
            else:
                external += 1

        total = internal + external
        if total == 0:
            return AuditCheck(
                name="Internal / External Links",
                status="warning",
                value="0 links",
                message="No links found on this page.",
            )
        return AuditCheck(
            name="Internal / External Links",
            status="pass",
            value=f"{internal} internal, {external} external",
            message=f"Page has {total} links ({internal} internal, {external} external).",
        )

    def check_page_speed(self, response_time_ms: int) -> AuditCheck:
        if response_time_ms < 1000:
            return AuditCheck(
                name="Server Response Time",
                status="pass",
                value=f"{response_time_ms} ms",
                message=f"Excellent response time ({response_time_ms} ms). Under 1 second.",
            )
        if response_time_ms < 3000:
            return AuditCheck(
                name="Server Response Time",
                status="warning",
                value=f"{response_time_ms} ms",
                message=f"Response time is {response_time_ms} ms. Aim for under 1 second.",
            )
        return AuditCheck(
            name="Server Response Time",
            status="fail",
            value=f"{response_time_ms} ms",
            message=f"Slow response time ({response_time_ms} ms). This hurts rankings and UX.",
        )

    def check_mobile(self, soup: BeautifulSoup) -> AuditCheck:
        viewport = soup.find("meta", attrs={"name": re.compile(r"^viewport$", re.I)})
        if viewport and viewport.get("content", ""):
            content = viewport["content"]
            return AuditCheck(
                name="Mobile Viewport",
                status="pass",
                value="Present",
                message=f'Viewport meta tag found: content="{content}"',
            )
        return AuditCheck(
            name="Mobile Viewport",
            status="fail",
            value="Missing",
            message="No viewport meta tag. Page won't be mobile-friendly.",
        )

    def check_canonical(self, soup: BeautifulSoup) -> AuditCheck:
        canonical = soup.find("link", attrs={"rel": "canonical"})
        if canonical and canonical.get("href", "").strip():
            return AuditCheck(
                name="Canonical Tag",
                status="pass",
                value="Present",
                message=f'Canonical URL: {canonical["href"]}',
            )
        return AuditCheck(
            name="Canonical Tag",
            status="warning",
            value="Missing",
            message="No canonical tag. Recommended to prevent duplicate content issues.",
        )

    def check_og_tags(self, soup: BeautifulSoup) -> AuditCheck:
        og_keys = ["og:title", "og:description", "og:image"]
        found = []
        missing = []
        for key in og_keys:
            tag = soup.find("meta", attrs={"property": key})
            if tag and tag.get("content", "").strip():
                found.append(key)
            else:
                missing.append(key)

        if not missing:
            return AuditCheck(
                name="Open Graph Tags",
                status="pass",
                value=f"{len(found)}/3 present",
                message="All essential Open Graph tags are present (title, description, image).",
            )
        status = "warning" if found else "fail"
        return AuditCheck(
            name="Open Graph Tags",
            status=status,
            value=f"{len(found)}/3 present",
            message=f"Missing OG tags: {', '.join(missing)}. Affects social sharing previews.",
        )

    def check_schema(self, soup: BeautifulSoup) -> AuditCheck:
        schema_tags = soup.find_all("script", attrs={"type": "application/ld+json"})
        valid = []
        for tag in schema_tags:
            try:
                data = json.loads(tag.string or "")
                schema_type = data.get("@type", "Unknown") if isinstance(data, dict) else "Array"
                valid.append(schema_type)
            except (json.JSONDecodeError, TypeError):
                pass

        if valid:
            return AuditCheck(
                name="Schema Markup (JSON-LD)",
                status="pass",
                value=f"{len(valid)} schema(s) found",
                message=f"Schema types found: {', '.join(valid)}.",
            )
        return AuditCheck(
            name="Schema Markup (JSON-LD)",
            status="warning",
            value="None found",
            message="No JSON-LD schema markup found. Adding schema can enable rich results.",
        )

    # ------------------------------------------------------------------
    # Scoring
    # ------------------------------------------------------------------

    @staticmethod
    def calculate_score(checks: list[AuditCheck]) -> int:
        """
        Simple weighted scoring:
          pass    = full weight
          warning = half weight
          fail    = no weight
        """
        weights = {
            "Title Tag": 15,
            "Meta Description": 12,
            "Heading Structure (H1)": 12,
            "Image Alt Text": 10,
            "Internal / External Links": 8,
            "Server Response Time": 15,
            "Mobile Viewport": 12,
            "Canonical Tag": 6,
            "Open Graph Tags": 5,
            "Schema Markup (JSON-LD)": 5,
        }
        total_weight = sum(weights.values())
        earned = 0
        for check in checks:
            w = weights.get(check.name, 5)
            if check.status == "pass":
                earned += w
            elif check.status == "warning":
                earned += w * 0.5
        return round((earned / total_weight) * 100)

    # ------------------------------------------------------------------
    # Main entry point
    # ------------------------------------------------------------------

    def run_audit(self, url: str) -> AuditResult:
        """
        Fetch the page, run all checks, return an AuditResult.
        Raises httpx.HTTPError or other exceptions on failure.
        """
        html, load_time_ms, _status = self.fetch_page(url)
        soup = BeautifulSoup(html, "html.parser")

        # Word count (visible text)
        visible_text = soup.get_text(separator=" ", strip=True)
        word_count = len(visible_text.split())

        checks = [
            self.check_title(soup),
            self.check_meta_description(soup),
            self.check_headings(soup),
            self.check_images(soup),
            self.check_links(soup, url),
            self.check_page_speed(load_time_ms),
            self.check_mobile(soup),
            self.check_canonical(soup),
            self.check_og_tags(soup),
            self.check_schema(soup),
        ]

        score = self.calculate_score(checks)

        return AuditResult(
            url=url,
            score=score,
            checks=checks,
            load_time_ms=load_time_ms,
            word_count=word_count,
        )
