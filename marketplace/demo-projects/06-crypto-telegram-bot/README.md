# Crypto Price Alert Telegram Bot

A fully-featured Telegram bot that tracks cryptocurrency prices and sends instant alerts when your targets are hit.

## Features

- Real-time prices via CoinGecko (free, no API key required)
- Price alerts: notify when a coin goes above or below your target
- Top 10 coins by market cap
- 30-second price caching to respect rate limits
- Persistent SQLite storage for alerts
- One-command deployment to Railway.app

## Quick Start

### 1. Create a Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot` and follow the prompts
3. Copy the **HTTP API token** you receive

### 2. Install Dependencies

```bash
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env and paste your bot token
```

### 4. Run

```bash
python bot.py
```

---

## Commands

| Command | Example | Description |
|---------|---------|-------------|
| `/start` | `/start` | Welcome message and command list |
| `/price` | `/price BTC` | Current price + 24h change |
| `/alert` | `/alert ETH 3000 above` | Create a price alert |
| `/alerts` | `/alerts` | List your active alerts |
| `/cancel` | `/cancel 5` | Delete alert by ID |
| `/top10` | `/top10` | Top 10 coins by market cap |

### Alert Examples

```
/alert BTC 60000 above    → Notify when BTC goes above $60,000
/alert ETH 2500 below     → Notify when ETH drops below $2,500
/alert SOL 150 above      → Notify when SOL crosses $150
```

---

## Supported Coins

BTC, ETH, SOL, BNB, XRP, ADA, DOGE, AVAX, DOT, MATIC, LINK, UNI, ATOM, LTC, BCH, NEAR, APT, OP, ARB, SUI, TON, SHIB, TRX, PEPE

### Adding More Coins

Open `price_fetcher.py` and add entries to `SYMBOL_MAP`:

```python
SYMBOL_MAP = {
    ...
    "MYTOKEN": "my-token-coingecko-id",  # Find the ID on coingecko.com/coins
}
```

---

## Deploy to Railway.app (Free Tier)

1. Push this folder to a GitHub repository
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
3. Select your repository
4. Under **Variables**, add:
   - `TELEGRAM_BOT_TOKEN` = your token
5. Railway will auto-detect Python and start the bot
6. Your bot runs 24/7 for free (within Railway's free tier limits)

### Procfile (for Railway)

Create a `Procfile` in the project root:

```
worker: python bot.py
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Yes | Token from @BotFather |

---

## Project Structure

```
06-crypto-telegram-bot/
├── bot.py              # Main bot & command handlers
├── database.py         # SQLite alert storage
├── price_fetcher.py    # CoinGecko API client with caching
├── alert_scheduler.py  # APScheduler background job
├── requirements.txt
├── .env.example
└── README.md
```

---

## License

MIT — free to use and modify.
