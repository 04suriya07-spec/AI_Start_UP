"""
LinkedIn lead scraper using Playwright with persistent browser profile.

ETHICAL USE NOTICE:
- Use only for lawful business purposes on profiles you have permission to access.
- Respect LinkedIn's Terms of Service and robots.txt.
- Add reasonable delays between requests (already built in).
- Do not scrape personal data without a legitimate legal basis under applicable privacy laws.
"""
from __future__ import annotations
import random
import time
import logging
from pathlib import Path
from typing import Optional

from playwright.sync_api import sync_playwright, Page, Browser, BrowserContext

logger = logging.getLogger(__name__)

PROFILE_DIR = str(Path(__file__).parent / "browser_profile")
LINKEDIN_BASE = "https://www.linkedin.com"


def _polite_delay(min_s: float = 2.0, max_s: float = 5.0) -> None:
    """Sleep for a random duration to avoid rate limiting."""
    time.sleep(random.uniform(min_s, max_s))


def _safe_text(page: Page, selector: str, default: str = "") -> str:
    try:
        el = page.query_selector(selector)
        return el.inner_text().strip() if el else default
    except Exception:
        return default


class LinkedInScraper:
    """
    Playwright-based LinkedIn scraper with persistent login profile.

    Usage:
        scraper = LinkedInScraper()
        scraper.start()
        leads = scraper.search_people("machine learning engineer San Francisco", limit=20)
        scraper.close()
    """

    def __init__(self, headless: bool = True) -> None:
        self.headless = headless
        self._playwright = None
        self._browser: Optional[Browser] = None
        self._context: Optional[BrowserContext] = None
        self._page: Optional[Page] = None

    def start(self) -> None:
        """Launch the browser with a persistent profile so LinkedIn login persists."""
        self._playwright = sync_playwright().start()
        self._context = self._playwright.chromium.launch_persistent_context(
            user_data_dir=PROFILE_DIR,
            headless=self.headless,
            args=["--no-sandbox", "--disable-dev-shm-usage"],
            viewport={"width": 1280, "height": 900},
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            ),
        )
        self._page = self._context.new_page()
        logger.info("Browser started (headless=%s, profile=%s)", self.headless, PROFILE_DIR)

    def close(self) -> None:
        """Close browser and Playwright."""
        if self._context:
            self._context.close()
        if self._playwright:
            self._playwright.stop()
        logger.info("Browser closed.")

    def _ensure_logged_in(self) -> bool:
        """Return True if the current session is logged into LinkedIn."""
        self._page.goto(f"{LINKEDIN_BASE}/feed", wait_until="domcontentloaded", timeout=30_000)
        _polite_delay(1.5, 2.5)
        return "feed" in self._page.url

    # ------------------------------------------------------------------
    # People search
    # ------------------------------------------------------------------

    def search_people(self, query: str, limit: int = 50) -> list[dict]:
        """
        Search LinkedIn for people matching *query* and return up to *limit* leads.

        Each lead dict contains:
            name, headline, location, company, profile_url, connection_degree
        """
        if not self._ensure_logged_in():
            raise RuntimeError(
                "Not logged into LinkedIn. Run the scraper once with headless=False and log in manually. "
                "Your credentials will be saved in the browser_profile folder."
            )

        leads: list[dict] = []
        page_num = 1

        while len(leads) < limit:
            search_url = (
                f"{LINKEDIN_BASE}/search/results/people/"
                f"?keywords={query.replace(' ', '%20')}&page={page_num}"
            )
            logger.info("Fetching search page %d: %s", page_num, search_url)
            self._page.goto(search_url, wait_until="domcontentloaded", timeout=30_000)
            _polite_delay(2.5, 4.0)

            # Wait for results container
            try:
                self._page.wait_for_selector(
                    "div.search-results-container, ul.reusable-search__entity-result-list",
                    timeout=10_000,
                )
            except Exception:
                logger.warning("Search results container not found on page %d.", page_num)
                break

            # Scroll to load lazy images / dynamic content
            self._page.evaluate("window.scrollTo(0, document.body.scrollHeight / 2)")
            _polite_delay(1.0, 2.0)
            self._page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            _polite_delay(1.0, 2.0)

            # Extract result cards
            cards = self._page.query_selector_all(
                "li.reusable-search__result-container, "
                "div.entity-result"
            )

            if not cards:
                logger.info("No cards found on page %d — stopping.", page_num)
                break

            for card in cards:
                if len(leads) >= limit:
                    break
                lead = self._extract_card(card)
                if lead:
                    leads.append(lead)

            # Check for next-page button
            next_btn = self._page.query_selector(
                "button[aria-label='Next']"
            )
            if next_btn and not next_btn.is_disabled():
                page_num += 1
                _polite_delay(3.0, 5.0)
            else:
                break

        logger.info("search_people: collected %d leads for query '%s'", len(leads), query)
        return leads

    def _extract_card(self, card) -> Optional[dict]:
        """Extract lead info from a single search result card element."""
        try:
            # Name
            name_el = card.query_selector(
                "span[aria-hidden='true'], .entity-result__title-text a span[aria-hidden='true']"
            )
            name = name_el.inner_text().strip() if name_el else ""
            if not name or name.lower() in ("linkedin member", ""):
                return None

            # Profile URL
            link_el = card.query_selector(
                "a.app-aware-link[href*='/in/'], a[href*='linkedin.com/in/']"
            )
            profile_url = ""
            if link_el:
                href = link_el.get_attribute("href") or ""
                # Strip query params
                profile_url = href.split("?")[0]

            # Headline / title
            headline_el = card.query_selector(
                ".entity-result__primary-subtitle, "
                ".search-result__info .subline-level-1"
            )
            headline = headline_el.inner_text().strip() if headline_el else ""

            # Location
            location_el = card.query_selector(
                ".entity-result__secondary-subtitle, "
                ".search-result__info .subline-level-2"
            )
            location = location_el.inner_text().strip() if location_el else ""

            # Connection degree
            degree_el = card.query_selector(
                ".entity-result__badge-text, .dist-value"
            )
            connection_degree = degree_el.inner_text().strip() if degree_el else ""

            # Current company (often in headline for people search)
            company = self._parse_company_from_headline(headline)

            return {
                "name": name,
                "headline": headline,
                "location": location,
                "company": company,
                "profile_url": profile_url if profile_url.startswith("http") else f"{LINKEDIN_BASE}{profile_url}",
                "connection_degree": connection_degree,
                "email": "",  # populated by get_profile_details if needed
                "about": "",
            }
        except Exception as exc:
            logger.debug("Card extraction error: %s", exc)
            return None

    @staticmethod
    def _parse_company_from_headline(headline: str) -> str:
        """
        Best-effort: extract company from headlines like 'Engineer at Acme Corp'.
        """
        for sep in [" at ", " @ ", " - ", " | "]:
            if sep in headline:
                parts = headline.split(sep, 1)
                if len(parts) == 2:
                    return parts[1].strip()
        return ""

    # ------------------------------------------------------------------
    # Profile detail page
    # ------------------------------------------------------------------

    def get_profile_details(self, profile_url: str) -> dict:
        """
        Visit a profile page and extract: about section, current role details,
        email (if visible in contact info).
        Returns a dict with keys: about, current_role, email.
        """
        logger.info("Fetching profile: %s", profile_url)
        self._page.goto(profile_url, wait_until="domcontentloaded", timeout=30_000)
        _polite_delay(2.5, 4.5)

        # Expand "See more" in About if present
        try:
            see_more = self._page.query_selector(
                "section.summary button, #about ~ div button.inline-show-more-text__button"
            )
            if see_more:
                see_more.click()
                _polite_delay(0.5, 1.0)
        except Exception:
            pass

        about = _safe_text(
            self._page,
            "#about ~ div div.display-flex span[aria-hidden='true'], "
            "section.summary .pv-about__summary-text"
        )

        current_role = _safe_text(
            self._page,
            ".experience-section li:first-child h3, "
            "#experience ~ div div[data-view-name='profile-component-entity']:first-child span[aria-hidden='true']"
        )

        # Try to open contact info modal to get email
        email = ""
        try:
            contact_link = self._page.query_selector(
                "a[href*='overlay/contact-info'], #top-card-text-details-contact-info"
            )
            if contact_link:
                contact_link.click()
                _polite_delay(1.5, 2.5)
                email_el = self._page.query_selector(
                    "section.ci-email a[href^='mailto:']"
                )
                if email_el:
                    email = (email_el.get_attribute("href") or "").replace("mailto:", "").strip()
                # Close modal
                close_btn = self._page.query_selector(
                    "button[aria-label='Dismiss'], button.artdeco-modal__dismiss"
                )
                if close_btn:
                    close_btn.click()
        except Exception as exc:
            logger.debug("Contact info extraction error: %s", exc)

        return {"about": about[:500], "current_role": current_role, "email": email}
