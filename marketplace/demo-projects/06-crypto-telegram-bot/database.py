"""
SQLite database operations for crypto price alerts.
"""
import sqlite3
import os
from datetime import datetime
from typing import Optional

DB_PATH = os.path.join(os.path.dirname(__file__), "alerts.db")


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize the database and create tables if they don't exist."""
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS alerts (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                chat_id     INTEGER NOT NULL,
                symbol      TEXT    NOT NULL,
                target_price REAL   NOT NULL,
                direction   TEXT    NOT NULL CHECK(direction IN ('above', 'below')),
                triggered   INTEGER NOT NULL DEFAULT 0,
                created_at  TEXT    NOT NULL
            )
        """)
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_chat_id ON alerts (chat_id)"
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_triggered ON alerts (triggered)"
        )
        conn.commit()


def add_alert(
    chat_id: int,
    symbol: str,
    target_price: float,
    direction: str,
) -> int:
    """
    Insert a new alert and return its row id.

    Args:
        chat_id:      Telegram chat/user id.
        symbol:       Coin symbol, e.g. 'BTC'.
        target_price: Price threshold in USD.
        direction:    'above' or 'below'.
    """
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO alerts (chat_id, symbol, target_price, direction, triggered, created_at)
            VALUES (?, ?, ?, ?, 0, ?)
            """,
            (chat_id, symbol.upper(), target_price, direction, datetime.utcnow().isoformat()),
        )
        conn.commit()
        return cursor.lastrowid


def get_user_alerts(chat_id: int) -> list[dict]:
    """Return all non-triggered alerts for a given chat_id."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, symbol, target_price, direction, created_at
            FROM alerts
            WHERE chat_id = ? AND triggered = 0
            ORDER BY created_at DESC
            """,
            (chat_id,),
        ).fetchall()
        return [dict(row) for row in rows]


def delete_alert(alert_id: int, chat_id: Optional[int] = None) -> bool:
    """
    Delete an alert by id.  If chat_id is provided the row must also belong
    to that chat (prevents users from deleting each other's alerts).
    Returns True if a row was deleted.
    """
    with get_connection() as conn:
        if chat_id is not None:
            cursor = conn.execute(
                "DELETE FROM alerts WHERE id = ? AND chat_id = ?",
                (alert_id, chat_id),
            )
        else:
            cursor = conn.execute("DELETE FROM alerts WHERE id = ?", (alert_id,))
        conn.commit()
        return cursor.rowcount > 0


def get_all_active_alerts() -> list[dict]:
    """Return every non-triggered alert (used by the scheduler)."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, chat_id, symbol, target_price, direction
            FROM alerts
            WHERE triggered = 0
            ORDER BY id
            """,
        ).fetchall()
        return [dict(row) for row in rows]


def mark_triggered(alert_id: int) -> None:
    """Mark an alert as triggered so it won't fire again."""
    with get_connection() as conn:
        conn.execute(
            "UPDATE alerts SET triggered = 1 WHERE id = ?",
            (alert_id,),
        )
        conn.commit()
