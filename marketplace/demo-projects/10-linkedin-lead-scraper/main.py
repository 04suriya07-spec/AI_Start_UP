"""
LinkedIn Lead Scraper — CLI entry point.

Usage examples:
  python main.py "machine learning engineer" --limit 20
  python main.py "VP Sales SaaS" --limit 10 --enrich --output leads.csv
  python main.py "founder fintech" --limit 15 --enrich --notion
  python main.py "marketing director London" --limit 5 --output leads.json
"""
from __future__ import annotations
import logging
import os
import sys
from datetime import datetime

import click
from dotenv import load_dotenv

load_dotenv()
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@click.command()
@click.argument("search_query")
@click.option("--limit", default=20, show_default=True, help="Number of leads to scrape")
@click.option(
    "--enrich/--no-enrich",
    default=False,
    help="Enrich leads with AI (pain points, outreach angle, opener)",
)
@click.option(
    "--output",
    default="leads.csv",
    show_default=True,
    help="Output file path. Extension determines format: .csv or .json",
)
@click.option(
    "--notion/--no-notion",
    default=False,
    help="Export leads to Notion database (requires NOTION_TOKEN and NOTION_DATABASE_ID)",
)
@click.option(
    "--headless/--no-headless",
    default=True,
    show_default=True,
    help="Run browser in headless mode (use --no-headless to log in manually)",
)
def scrape(
    search_query: str,
    limit: int,
    enrich: bool,
    output: str,
    notion: bool,
    headless: bool,
) -> None:
    """
    Scrape LinkedIn people search results for SEARCH_QUERY.

    First-time setup: run with --no-headless to open a visible browser,
    log into LinkedIn manually, then close. Your session will be saved to
    ./browser_profile and used for all future headless runs.
    """
    # Late imports so --help is fast
    from scraper import LinkedInScraper
    from enricher import enrich_batch
    from exporter import to_csv, to_json, to_notion

    click.echo(f"\n🔍 LinkedIn Lead Scraper")
    click.echo(f"   Query  : {search_query}")
    click.echo(f"   Limit  : {limit}")
    click.echo(f"   Enrich : {'Yes (AI)' if enrich else 'No'}")
    click.echo(f"   Output : {output}")
    if notion:
        click.echo(f"   Notion : Yes")
    click.echo()

    # ── Step 1: Scrape ────────────────────────────────────────────────────
    scraper = LinkedInScraper(headless=headless)
    leads: list[dict] = []

    try:
        scraper.start()

        click.echo(f"⏳ Scraping up to {limit} leads...")
        with click.progressbar(length=limit, label="Scraping", show_pos=True) as bar:
            # We can't easily hook into the scraper progress, so we update after
            leads = scraper.search_people(search_query, limit=limit)
            bar.update(len(leads))

        click.echo(f"✅ Scraped {len(leads)} leads.\n")

    except RuntimeError as exc:
        click.secho(f"\n❌ {exc}", fg="red")
        click.echo(
            "\nTip: Run with --no-headless to open the browser and log into LinkedIn.\n"
            "Your session will be saved for future headless runs."
        )
        sys.exit(1)
    except Exception as exc:
        click.secho(f"\n❌ Scraping error: {exc}", fg="red")
        logger.exception("Scraping failed")
        sys.exit(1)
    finally:
        scraper.close()

    if not leads:
        click.secho("No leads found. Try a different query.", fg="yellow")
        sys.exit(0)

    # ── Step 2: Enrich ────────────────────────────────────────────────────
    if enrich:
        click.echo(f"✨ Enriching {len(leads)} leads with AI...")
        enriched_count = 0

        def on_progress(current: int, total: int) -> None:
            nonlocal enriched_count
            enriched_count = current

        with click.progressbar(length=len(leads), label="Enriching", show_pos=True) as bar:
            def callback(current, total):
                bar.update(1)
            leads = enrich_batch(leads, progress_callback=callback)

        click.echo(f"✅ Enrichment complete.\n")

    # ── Step 3: Export ────────────────────────────────────────────────────
    output_lower = output.lower()
    if output_lower.endswith(".json"):
        path = to_json(leads, output)
        click.echo(f"📄 Saved to JSON: {path}")
    else:
        path = to_csv(leads, output)
        click.echo(f"📄 Saved to CSV: {path}")

    if notion:
        click.echo(f"📤 Exporting to Notion...")
        try:
            created = to_notion(leads)
            click.echo(f"✅ Created {created}/{len(leads)} Notion pages.")
        except ValueError as exc:
            click.secho(f"❌ Notion export failed: {exc}", fg="red")

    # ── Summary table ─────────────────────────────────────────────────────
    click.echo()
    click.echo("─" * 72)
    click.echo(f"{'Name':<30} {'Company':<20} {'Location':<20}")
    click.echo("─" * 72)
    for lead in leads[:10]:
        name = (lead.get("name") or "")[:29]
        company = (lead.get("company") or "")[:19]
        location = (lead.get("location") or "")[:19]
        click.echo(f"{name:<30} {company:<20} {location:<20}")

    if len(leads) > 10:
        click.echo(f"  ... and {len(leads) - 10} more")
    click.echo("─" * 72)
    click.echo(f"\n🎉 Done! {len(leads)} leads saved to {output}")
    if enrich:
        click.echo("   AI enrichment: pain points, outreach angle, and personalized openers included.")
    click.echo()


if __name__ == "__main__":
    scrape()
