"""
CoinGecko API client with 30-second price caching.
"""
import time
import requests
from typing import Optional

# Map common ticker symbols → CoinGecko coin IDs
SYMBOL_MAP: dict[str, str] = {
    "BTC":  "bitcoin",
    "ETH":  "ethereum",
    "SOL":  "solana",
    "BNB":  "binancecoin",
    "XRP":  "ripple",
    "ADA":  "cardano",
    "DOGE": "dogecoin",
    "AVAX": "avalanche-2",
    "DOT":  "polkadot",
    "MATIC":"matic-network",
    "LINK": "chainlink",
    "UNI":  "uniswap",
    "ATOM": "cosmos",
    "LTC":  "litecoin",
    "BCH":  "bitcoin-cash",
    "NEAR": "near",
    "APT":  "aptos",
    "OP":   "optimism",
    "ARB":  "arbitrum",
    "SUI":  "sui",
    "TON":  "the-open-network",
    "SHIB": "shiba-inu",
    "TRX":  "tron",
    "PEPE": "pepe",
}

COINGECKO_BASE = "https://api.coingecko.com/api/v3"
CACHE_TTL = 30  # seconds


class PriceFetcher:
    def __init__(self) -> None:
        self._cache: dict[str, tuple[float, float]] = {}  # coin_id → (price, timestamp)
        self._change_cache: dict[str, tuple[float, float]] = {}  # coin_id → (change_24h, timestamp)
        self._session = requests.Session()
        self._session.headers.update({"Accept": "application/json"})

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _symbol_to_id(self, symbol: str) -> Optional[str]:
        return SYMBOL_MAP.get(symbol.upper())

    def _is_fresh(self, timestamp: float) -> bool:
        return (time.time() - timestamp) < CACHE_TTL

    def _fetch_markets(self, coin_ids: list[str]) -> dict[str, dict]:
        """
        Hit /coins/markets for a batch of coin IDs and return a mapping
        coin_id → {usd_price, price_change_percentage_24h}.
        """
        ids_param = ",".join(coin_ids)
        resp = self._session.get(
            f"{COINGECKO_BASE}/coins/markets",
            params={
                "vs_currency": "usd",
                "ids": ids_param,
                "order": "market_cap_desc",
                "per_page": len(coin_ids),
                "page": 1,
                "sparkline": "false",
                "price_change_percentage": "24h",
            },
            timeout=10,
        )
        resp.raise_for_status()
        return {item["id"]: item for item in resp.json()}

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def get_price(self, symbol: str) -> Optional[float]:
        """
        Return the current USD price for *symbol* (e.g. 'BTC').
        Returns None if the symbol is unknown or the API call fails.
        Cached for CACHE_TTL seconds.
        """
        coin_id = self._symbol_to_id(symbol)
        if coin_id is None:
            return None

        cached = self._cache.get(coin_id)
        if cached and self._is_fresh(cached[1]):
            return cached[0]

        try:
            data = self._fetch_markets([coin_id])
            if coin_id not in data:
                return None
            price = float(data[coin_id]["current_price"])
            change = data[coin_id].get("price_change_percentage_24h", 0.0) or 0.0
            now = time.time()
            self._cache[coin_id] = (price, now)
            self._change_cache[coin_id] = (change, now)
            return price
        except Exception:
            return None

    def get_price_with_change(self, symbol: str) -> Optional[tuple[float, float]]:
        """
        Return (current_price_usd, change_24h_pct) or None.
        """
        coin_id = self._symbol_to_id(symbol)
        if coin_id is None:
            return None

        # Trigger a fresh fetch (or use cache)
        price = self.get_price(symbol)
        if price is None:
            return None

        cached_change = self._change_cache.get(coin_id)
        change = cached_change[0] if cached_change else 0.0
        return price, change

    def get_multiple_prices(self, symbols: list[str]) -> dict[str, Optional[float]]:
        """
        Fetch prices for multiple symbols in one API call.
        Returns mapping symbol → price (None if unknown/error).
        """
        # Split into cached and uncached
        result: dict[str, Optional[float]] = {}
        to_fetch: dict[str, str] = {}  # symbol → coin_id

        now = time.time()
        for sym in symbols:
            sym_upper = sym.upper()
            coin_id = self._symbol_to_id(sym_upper)
            if coin_id is None:
                result[sym_upper] = None
                continue
            cached = self._cache.get(coin_id)
            if cached and self._is_fresh(cached[1]):
                result[sym_upper] = cached[0]
            else:
                to_fetch[sym_upper] = coin_id

        if to_fetch:
            try:
                data = self._fetch_markets(list(to_fetch.values()))
                for sym_upper, coin_id in to_fetch.items():
                    if coin_id in data:
                        price = float(data[coin_id]["current_price"])
                        change = data[coin_id].get("price_change_percentage_24h", 0.0) or 0.0
                        self._cache[coin_id] = (price, now)
                        self._change_cache[coin_id] = (change, now)
                        result[sym_upper] = price
                    else:
                        result[sym_upper] = None
            except Exception:
                for sym_upper in to_fetch:
                    result[sym_upper] = None

        return result

    def get_top10(self) -> list[dict]:
        """
        Return the top 10 coins by market cap with price and 24h change.
        """
        try:
            resp = self._session.get(
                f"{COINGECKO_BASE}/coins/markets",
                params={
                    "vs_currency": "usd",
                    "order": "market_cap_desc",
                    "per_page": 10,
                    "page": 1,
                    "sparkline": "false",
                    "price_change_percentage": "24h",
                },
                timeout=10,
            )
            resp.raise_for_status()
            return [
                {
                    "symbol": item["symbol"].upper(),
                    "name": item["name"],
                    "price": item["current_price"],
                    "change_24h": item.get("price_change_percentage_24h", 0.0) or 0.0,
                }
                for item in resp.json()
            ]
        except Exception:
            return []

    def supported_symbols(self) -> list[str]:
        return sorted(SYMBOL_MAP.keys())
