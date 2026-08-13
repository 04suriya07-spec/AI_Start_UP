"""
APScheduler job that checks all active price alerts every 60 seconds
and fires Telegram notifications when conditions are met.
"""
import logging
from typing import Optional

from database import get_all_active_alerts, mark_triggered
from price_fetcher import PriceFetcher

logger = logging.getLogger(__name__)

# Module-level references set by bot.py at startup
_application = None   # telegram.ext.Application
_price_fetcher: Optional[PriceFetcher] = None


def setup(application, price_fetcher: PriceFetcher) -> None:
    """Called by bot.py to inject dependencies."""
    global _application, _price_fetcher
    _application = application
    _price_fetcher = price_fetcher


def _format_price(price: float) -> str:
    if price >= 1:
        return f"${price:,.2f}"
    return f"${price:.6f}"


async def check_all_alerts() -> None:
    """
    Async job scheduled by APScheduler (AsyncIOScheduler).

    1. Load all non-triggered alerts from SQLite.
    2. Batch-fetch prices for unique symbols.
    3. For each alert, check if the condition is met.
    4. Send a Telegram message and mark the alert triggered.
    """
    if _application is None or _price_fetcher is None:
        logger.warning("alert_scheduler not initialised — skipping check.")
        return

    alerts = get_all_active_alerts()
    if not alerts:
        return

    # Collect unique symbols and fetch prices in one go
    unique_symbols = list({a["symbol"] for a in alerts})
    prices = _price_fetcher.get_multiple_prices(unique_symbols)

    for alert in alerts:
        symbol = alert["symbol"]
        current_price = prices.get(symbol)
        if current_price is None:
            logger.warning("Could not fetch price for %s — skipping alert %d", symbol, alert["id"])
            continue

        target = alert["target_price"]
        direction = alert["direction"]

        triggered = (
            (direction == "above" and current_price >= target)
            or (direction == "below" and current_price <= target)
        )

        if not triggered:
            continue

        # Mark first so a slow send doesn't cause a double notification
        mark_triggered(alert["id"])

        direction_emoji = "📈" if direction == "above" else "📉"
        message = (
            f"🔔 *Price Alert Triggered!*\n\n"
            f"{direction_emoji} *{symbol}* has gone *{direction}* your target of "
            f"{_format_price(target)}\n\n"
            f"Current price: *{_format_price(current_price)}*\n\n"
            f"Alert #{alert['id']} has been removed."
        )

        try:
            await _application.bot.send_message(
                chat_id=alert["chat_id"],
                text=message,
                parse_mode="Markdown",
            )
            logger.info(
                "Alert %d fired for chat %d: %s %s %s (current %s)",
                alert["id"],
                alert["chat_id"],
                symbol,
                direction,
                target,
                current_price,
            )
        except Exception as exc:
            logger.error("Failed to send alert %d: %s", alert["id"], exc)
