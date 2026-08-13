"""
Crypto Price Alert Telegram Bot
================================
Commands:
  /start          — Welcome message
  /price BTC      — Current price + 24h change
  /alert BTC 50000 above — Create a price alert
  /alerts         — List your active alerts
  /cancel 3       — Delete alert #3
  /top10          — Top 10 crypto prices
"""
import asyncio
import logging
import os

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from dotenv import load_dotenv
from telegram import Update
from telegram.constants import ParseMode
from telegram.ext import (
    Application,
    CommandHandler,
    ContextTypes,
)

import alert_scheduler
import database
from price_fetcher import PriceFetcher

load_dotenv()
logging.basicConfig(
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    level=logging.INFO,
)
logger = logging.getLogger(__name__)

price_fetcher = PriceFetcher()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _fmt(price: float) -> str:
    return f"${price:,.2f}" if price >= 1 else f"${price:.6f}"


def _change_emoji(change: float) -> str:
    return "🟢" if change >= 0 else "🔴"


# ---------------------------------------------------------------------------
# Handlers
# ---------------------------------------------------------------------------

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    text = (
        "👋 *Welcome to CryptoAlert Bot!*\n\n"
        "I track crypto prices and notify you when they hit your targets.\n\n"
        "*Commands:*\n"
        "📊 `/price BTC` — Get current price\n"
        "🔔 `/alert BTC 50000 above` — Set a price alert\n"
        "📋 `/alerts` — View your active alerts\n"
        "❌ `/cancel 3` — Delete alert #3\n"
        "🏆 `/top10` — Top 10 coins by market cap\n\n"
        "_Supported coins: BTC, ETH, SOL, BNB, XRP, ADA, DOGE, AVAX, DOT, MATIC, LINK, and more._"
    )
    await update.message.reply_text(text, parse_mode=ParseMode.MARKDOWN)


async def price(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not context.args:
        await update.message.reply_text("Usage: `/price BTC`", parse_mode=ParseMode.MARKDOWN)
        return

    symbol = context.args[0].upper()
    result = price_fetcher.get_price_with_change(symbol)

    if result is None:
        supported = ", ".join(price_fetcher.supported_symbols())
        await update.message.reply_text(
            f"❓ Unknown symbol *{symbol}*.\n\nSupported: `{supported}`",
            parse_mode=ParseMode.MARKDOWN,
        )
        return

    current_price, change_24h = result
    emoji = _change_emoji(change_24h)
    sign = "+" if change_24h >= 0 else ""

    text = (
        f"💰 *{symbol}*\n\n"
        f"Price: *{_fmt(current_price)}*\n"
        f"24h change: {emoji} *{sign}{change_24h:.2f}%*"
    )
    await update.message.reply_text(text, parse_mode=ParseMode.MARKDOWN)


async def alert(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if len(context.args) < 3:
        await update.message.reply_text(
            "Usage: `/alert BTC 50000 above`\nDirections: `above` or `below`",
            parse_mode=ParseMode.MARKDOWN,
        )
        return

    symbol = context.args[0].upper()
    direction = context.args[2].lower()

    if direction not in ("above", "below"):
        await update.message.reply_text("Direction must be `above` or `below`.", parse_mode=ParseMode.MARKDOWN)
        return

    if price_fetcher._symbol_to_id(symbol) is None:
        await update.message.reply_text(
            f"❓ Unknown symbol *{symbol}*.", parse_mode=ParseMode.MARKDOWN
        )
        return

    try:
        target_price = float(context.args[1].replace(",", ""))
    except ValueError:
        await update.message.reply_text("❌ Invalid price. Use a number like `50000`.", parse_mode=ParseMode.MARKDOWN)
        return

    alert_id = database.add_alert(
        chat_id=update.effective_chat.id,
        symbol=symbol,
        target_price=target_price,
        direction=direction,
    )

    current = price_fetcher.get_price(symbol)
    current_str = f"\nCurrent price: *{_fmt(current)}*" if current else ""

    direction_emoji = "📈" if direction == "above" else "📉"
    text = (
        f"✅ *Alert created!* (ID: {alert_id})\n\n"
        f"{direction_emoji} Notify me when *{symbol}* goes *{direction}* "
        f"*{_fmt(target_price)}*{current_str}\n\n"
        f"Use `/cancel {alert_id}` to remove this alert."
    )
    await update.message.reply_text(text, parse_mode=ParseMode.MARKDOWN)


async def alerts(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    chat_id = update.effective_chat.id
    rows = database.get_user_alerts(chat_id)

    if not rows:
        await update.message.reply_text(
            "You have no active alerts.\n\nCreate one with `/alert BTC 50000 above`.",
            parse_mode=ParseMode.MARKDOWN,
        )
        return

    lines = ["📋 *Your Active Alerts:*\n"]
    for row in rows:
        direction_emoji = "📈" if row["direction"] == "above" else "📉"
        lines.append(
            f"*#{row['id']}* — {direction_emoji} {row['symbol']} {row['direction']} "
            f"{_fmt(row['target_price'])}"
        )

    lines.append(f"\n_Use `/cancel <id>` to remove an alert._")
    await update.message.reply_text("\n".join(lines), parse_mode=ParseMode.MARKDOWN)


async def cancel(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not context.args:
        await update.message.reply_text("Usage: `/cancel 3`", parse_mode=ParseMode.MARKDOWN)
        return

    try:
        alert_id = int(context.args[0])
    except ValueError:
        await update.message.reply_text("❌ Please provide a valid alert ID number.", parse_mode=ParseMode.MARKDOWN)
        return

    deleted = database.delete_alert(alert_id, chat_id=update.effective_chat.id)
    if deleted:
        await update.message.reply_text(f"✅ Alert #{alert_id} has been removed.", parse_mode=ParseMode.MARKDOWN)
    else:
        await update.message.reply_text(
            f"❓ Alert #{alert_id} not found. Use `/alerts` to see your active alerts.",
            parse_mode=ParseMode.MARKDOWN,
        )


async def top10(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text("⏳ Fetching top 10 coins...", parse_mode=ParseMode.MARKDOWN)
    coins = price_fetcher.get_top10()

    if not coins:
        await update.message.reply_text("❌ Could not fetch data. Try again later.")
        return

    lines = ["🏆 *Top 10 Cryptocurrencies*\n"]
    for i, coin in enumerate(coins, 1):
        emoji = _change_emoji(coin["change_24h"])
        sign = "+" if coin["change_24h"] >= 0 else ""
        lines.append(
            f"{i}. *{coin['symbol']}* — {_fmt(coin['price'])} "
            f"({emoji} {sign}{coin['change_24h']:.2f}%)"
        )

    await update.message.reply_text("\n".join(lines), parse_mode=ParseMode.MARKDOWN)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        raise RuntimeError("TELEGRAM_BOT_TOKEN is not set in environment.")

    database.init_db()
    logger.info("Database initialised.")

    app = Application.builder().token(token).build()

    # Register command handlers
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("price", price))
    app.add_handler(CommandHandler("alert", alert))
    app.add_handler(CommandHandler("alerts", alerts))
    app.add_handler(CommandHandler("cancel", cancel))
    app.add_handler(CommandHandler("top10", top10))

    # Set up APScheduler to check alerts every 60 seconds
    alert_scheduler.setup(app, price_fetcher)
    scheduler = AsyncIOScheduler()
    scheduler.add_job(
        alert_scheduler.check_all_alerts,
        trigger="interval",
        seconds=60,
        id="check_alerts",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("Alert scheduler started (interval: 60s).")

    logger.info("Bot is running — press Ctrl+C to stop.")
    app.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
