"""
AI Image Alt Text Generator
Generates SEO-optimized alt text for images using OpenAI Vision API.
"""

import asyncio
import base64
import time
from typing import Optional

import httpx
from openai import AsyncOpenAI, OpenAI

from dotenv import load_dotenv
import os

load_dotenv()


class AltTextGenerator:
    """Generates descriptive alt text for images using GPT-4o-mini Vision."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OPENAI_API_KEY is required. Set it in your .env file.")
        self.client = OpenAI(api_key=self.api_key)
        self.async_client = AsyncOpenAI(api_key=self.api_key)

    def generate_alt_text(
        self,
        image_url: Optional[str] = None,
        base64_data: Optional[str] = None,
        context: str = "",
    ) -> str:
        """
        Generate concise, descriptive alt text for an image.

        Args:
            image_url: Public URL of the image.
            base64_data: Base64-encoded image data (jpeg/png).
            context: Optional context about the image (page topic, product name, etc.).

        Returns:
            Alt text string, max 125 characters.
        """
        if not image_url and not base64_data:
            raise ValueError("Either image_url or base64_data must be provided.")

        system_prompt = (
            f"Generate concise, descriptive alt text for this image. "
            f"Under 125 characters. No 'image of' prefix. "
            f"Include relevant keywords naturally. Context: {context}"
        )

        if image_url:
            image_content = {"type": "image_url", "image_url": {"url": image_url}}
        else:
            image_content = {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{base64_data}"},
            }

        response = self.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": [
                        image_content,
                        {"type": "text", "text": "Generate alt text for this image."},
                    ],
                },
            ],
            max_tokens=60,
        )

        alt_text = response.choices[0].message.content.strip()
        # Enforce 125 character limit
        if len(alt_text) > 125:
            alt_text = alt_text[:122] + "..."
        return alt_text

    async def _generate_single_async(
        self, image: dict, semaphore: asyncio.Semaphore
    ) -> str:
        """Generate alt text for a single image with rate limiting."""
        async with semaphore:
            url = image.get("url")
            base64_data = image.get("base64")
            context = image.get("context", "")

            system_prompt = (
                f"Generate concise, descriptive alt text for this image. "
                f"Under 125 characters. No 'image of' prefix. "
                f"Include relevant keywords naturally. Context: {context}"
            )

            if url:
                image_content = {"type": "image_url", "image_url": {"url": url}}
            elif base64_data:
                image_content = {
                    "type": "image_url",
                    "image_url": {"url": f"data:image/jpeg;base64,{base64_data}"},
                }
            else:
                return ""

            response = await self.async_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {
                        "role": "user",
                        "content": [
                            image_content,
                            {
                                "type": "text",
                                "text": "Generate alt text for this image.",
                            },
                        ],
                    },
                ],
                max_tokens=60,
            )

            alt_text = response.choices[0].message.content.strip()
            if len(alt_text) > 125:
                alt_text = alt_text[:122] + "..."
            return alt_text

    async def generate_batch(
        self, images: list[dict], rate_limit: int = 3
    ) -> list[str]:
        """
        Process multiple images concurrently, respecting rate limits.

        Args:
            images: List of dicts with keys: url or base64, optional context.
            rate_limit: Max concurrent requests per second (default 3).

        Returns:
            List of alt text strings in the same order as input.
        """
        semaphore = asyncio.Semaphore(rate_limit)
        tasks = [self._generate_single_async(img, semaphore) for img in images]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        alt_texts = []
        for r in results:
            if isinstance(r, Exception):
                print(f"Error generating alt text: {r}")
                alt_texts.append("")
            else:
                alt_texts.append(r)
        return alt_texts

    def generate_batch_sync(self, images: list[dict], rate_limit: int = 3) -> list[str]:
        """Synchronous wrapper for generate_batch."""
        return asyncio.run(self.generate_batch(images, rate_limit))

    def image_url_to_base64(self, url: str) -> str:
        """
        Download an image from a URL and convert to base64.

        Args:
            url: Public image URL.

        Returns:
            Base64-encoded image string.
        """
        with httpx.Client(timeout=30) as client:
            response = client.get(url, follow_redirects=True)
            response.raise_for_status()
            return base64.b64encode(response.content).decode("utf-8")
