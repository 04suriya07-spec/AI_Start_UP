"""
CLI for AI Image Alt Text Generator
Usage:
  python cli.py url <image_url>
  python cli.py folder ./images --output alt-texts.json
  python cli.py wordpress
"""

import json
import os
import sys
from pathlib import Path

import click
from dotenv import load_dotenv

load_dotenv()


@click.group()
def cli():
    """AI Image Alt Text Generator — generate SEO-optimized alt text for images."""
    pass


@cli.command()
@click.argument("image_url")
@click.option("--context", "-c", default="", help="Context about the image (e.g., product name, page topic)")
def url(image_url: str, context: str):
    """Generate alt text for a single image URL."""
    from generator import AltTextGenerator

    click.echo(f"Generating alt text for: {image_url}")
    generator = AltTextGenerator()

    try:
        alt_text = generator.generate_alt_text(image_url=image_url, context=context)
        click.echo(f"\nAlt text ({len(alt_text)} chars):")
        click.secho(f'  "{alt_text}"', fg="green", bold=True)
    except Exception as e:
        click.secho(f"Error: {e}", fg="red", err=True)
        sys.exit(1)


@cli.command()
@click.argument("folder", type=click.Path(exists=True, file_okay=False))
@click.option(
    "--output",
    "-o",
    default="alt-texts.json",
    help="Output JSON file path (default: alt-texts.json)",
)
@click.option("--context", "-c", default="", help="Context applied to all images")
@click.option("--rate-limit", default=3, help="Max concurrent API requests (default: 3)")
def folder(folder: str, output: str, context: str, rate_limit: int):
    """Process a folder of images and save alt texts to JSON."""
    from generator import AltTextGenerator

    SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"}

    folder_path = Path(folder)
    image_files = [
        f for f in folder_path.iterdir()
        if f.is_file() and f.suffix.lower() in SUPPORTED_EXTS
    ]

    if not image_files:
        click.secho(f"No image files found in {folder}", fg="yellow")
        sys.exit(0)

    click.echo(f"Found {len(image_files)} images in {folder}")
    generator = AltTextGenerator()

    # Prepare batch
    images = []
    for img_path in image_files:
        click.echo(f"  Loading {img_path.name}...")
        try:
            import base64
            with open(img_path, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("utf-8")
            images.append({"base64": b64, "context": context, "_filename": img_path.name})
        except Exception as e:
            click.secho(f"  Warning: Could not load {img_path.name}: {e}", fg="yellow")

    click.echo(f"\nGenerating alt texts (rate limit: {rate_limit} req/s)...")

    with click.progressbar(length=len(images), label="Processing") as bar:
        # We need sync processing here for the progress bar
        results = []
        for img in images:
            try:
                alt = generator.generate_alt_text(
                    base64_data=img["base64"], context=img.get("context", "")
                )
            except Exception as e:
                alt = f"ERROR: {e}"
            results.append({"filename": img["_filename"], "alt_text": alt})
            bar.update(1)

    # Save to JSON
    output_path = Path(output)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    click.secho(f"\nSaved {len(results)} alt texts to {output_path}", fg="green")

    # Print summary table
    click.echo("\nResults:")
    for r in results:
        status = "OK" if not r["alt_text"].startswith("ERROR") else "FAIL"
        color = "green" if status == "OK" else "red"
        click.secho(f"  [{status}] {r['filename'][:40]:<40} {r['alt_text'][:60]}", fg=color)


@cli.command()
@click.option("--dry-run", is_flag=True, help="Generate alt texts but don't update WordPress")
@click.option(
    "--wp-url",
    envvar="WP_URL",
    default=None,
    help="WordPress site URL (overrides .env)",
)
@click.option(
    "--username",
    envvar="WP_USERNAME",
    default=None,
    help="WordPress username (overrides .env)",
)
@click.option(
    "--app-password",
    envvar="WP_APP_PASSWORD",
    default=None,
    help="WordPress application password (overrides .env)",
)
def wordpress(dry_run: bool, wp_url, username, app_password):
    """Sync alt texts for all WordPress media items missing alt text."""
    from wordpress_sync import WordPressSyncer

    click.echo("Connecting to WordPress...")

    try:
        syncer = WordPressSyncer(
            wp_url=wp_url, username=username, app_password=app_password
        )
    except ValueError as e:
        click.secho(f"Configuration error: {e}", fg="red", err=True)
        click.echo("\nSetup instructions:")
        click.echo("1. Copy .env.example to .env")
        click.echo("2. Fill in WP_URL, WP_USERNAME, WP_APP_PASSWORD")
        click.echo("3. Generate app password: WordPress Admin > Users > Profile > Application Passwords")
        sys.exit(1)

    if dry_run:
        click.secho("[DRY RUN] Will generate but NOT update WordPress", fg="yellow")

    try:
        stats = syncer.sync_all(dry_run=dry_run)

        click.echo("\n" + "=" * 50)
        click.secho("Sync Complete!", fg="green", bold=True)
        click.echo(f"  Total images without alt text: {stats['total']}")
        click.echo(f"  Successfully updated: {stats['updated']}")
        click.echo(f"  Failed: {stats['failed']}")
        click.echo(f"  Skipped (empty result): {stats['skipped']}")

        if stats.get("generated_texts"):
            click.echo("\nGenerated alt texts:")
            for item in stats["generated_texts"][:10]:
                click.echo(f"  ID {item['id']}: {item['alt_text']}")
            if len(stats["generated_texts"]) > 10:
                click.echo(f"  ... and {len(stats['generated_texts']) - 10} more")

    except Exception as e:
        click.secho(f"Sync failed: {e}", fg="red", err=True)
        sys.exit(1)


if __name__ == "__main__":
    cli()
