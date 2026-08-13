"""
WordPress Alt Text Syncer
Fetches media items without alt text and updates them via WordPress REST API.
"""

import asyncio
from typing import Optional
import httpx
from dotenv import load_dotenv
import os

from generator import AltTextGenerator

load_dotenv()


class WordPressSyncer:
    """Syncs AI-generated alt text to WordPress media library."""

    def __init__(
        self,
        wp_url: Optional[str] = None,
        username: Optional[str] = None,
        app_password: Optional[str] = None,
    ):
        self.wp_url = (wp_url or os.getenv("WP_URL", "")).rstrip("/")
        self.username = username or os.getenv("WP_USERNAME", "")
        self.app_password = app_password or os.getenv("WP_APP_PASSWORD", "")

        if not self.wp_url or not self.username or not self.app_password:
            raise ValueError(
                "WordPress credentials required. Set WP_URL, WP_USERNAME, WP_APP_PASSWORD in .env"
            )

        self.auth = (self.username, self.app_password)
        self.generator = AltTextGenerator()

    def get_media_without_alt(self) -> list[dict]:
        """
        Fetch all media items where alt_text is empty.

        Returns:
            List of media dicts with keys: id, source_url, title, alt_text.
        """
        all_media = []
        page = 1
        per_page = 100

        with httpx.Client(auth=self.auth, timeout=30) as client:
            while True:
                response = client.get(
                    f"{self.wp_url}/wp-json/wp/v2/media",
                    params={
                        "per_page": per_page,
                        "page": page,
                        "media_type": "image",
                        "_fields": "id,source_url,title,alt_text,mime_type",
                    },
                )

                if response.status_code == 400:
                    break  # No more pages

                response.raise_for_status()
                items = response.json()

                if not items:
                    break

                # Filter to items with empty alt text
                for item in items:
                    if not item.get("alt_text", "").strip():
                        all_media.append(
                            {
                                "id": item["id"],
                                "url": item["source_url"],
                                "title": item.get("title", {}).get("rendered", ""),
                                "alt_text": item.get("alt_text", ""),
                            }
                        )

                if len(items) < per_page:
                    break

                page += 1

        print(f"Found {len(all_media)} media items without alt text.")
        return all_media

    def update_alt_text(self, media_id: int, alt_text: str) -> bool:
        """
        Update alt text for a media item via WordPress REST API.

        Args:
            media_id: WordPress media post ID.
            alt_text: The alt text to set.

        Returns:
            True if successful, False otherwise.
        """
        with httpx.Client(auth=self.auth, timeout=30) as client:
            response = client.patch(
                f"{self.wp_url}/wp-json/wp/v2/media/{media_id}",
                json={"alt_text": alt_text},
            )

            if response.status_code in (200, 201):
                return True
            else:
                print(
                    f"Failed to update media {media_id}: {response.status_code} {response.text}"
                )
                return False

    def sync_all(self, dry_run: bool = False) -> dict:
        """
        Full sync: fetch all empty alt images, generate alt texts, update WordPress.

        Args:
            dry_run: If True, generate alt texts but don't update WordPress.

        Returns:
            Stats dict: {total, updated, failed, skipped, generated_texts}
        """
        stats = {
            "total": 0,
            "updated": 0,
            "failed": 0,
            "skipped": 0,
            "generated_texts": [],
        }

        media_items = self.get_media_without_alt()
        stats["total"] = len(media_items)

        if not media_items:
            print("No media items need alt text. All done!")
            return stats

        print(f"Generating alt text for {len(media_items)} images...")

        # Prepare images for batch generation
        images = [
            {
                "url": item["url"],
                "context": item["title"],
            }
            for item in media_items
        ]

        # Batch generate with rate limiting
        alt_texts = self.generator.generate_batch_sync(images, rate_limit=3)

        # Update WordPress
        for item, alt_text in zip(media_items, alt_texts):
            if not alt_text:
                print(f"  Skipping media {item['id']}: empty alt text generated")
                stats["skipped"] += 1
                continue

            stats["generated_texts"].append(
                {"id": item["id"], "url": item["url"], "alt_text": alt_text}
            )

            if dry_run:
                print(f"  [DRY RUN] Would update {item['id']}: {alt_text}")
                stats["updated"] += 1
            else:
                success = self.update_alt_text(item["id"], alt_text)
                if success:
                    print(f"  Updated {item['id']}: {alt_text}")
                    stats["updated"] += 1
                else:
                    stats["failed"] += 1

        print(
            f"\nSync complete: {stats['updated']} updated, "
            f"{stats['failed']} failed, {stats['skipped']} skipped"
        )
        return stats
