"""
RAG Chatbot
Answers customer questions using the knowledge base with conversation history.
Detects escalation triggers and routes to human agents when needed.
"""

import os
import sqlite3
import json
from typing import Optional
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

HISTORY_DB = "chat_history.db"
MAX_HISTORY_MESSAGES = 10

# Escalation trigger phrases — customer is asking for a human or expressing urgency
ESCALATION_TRIGGERS = [
    "speak to human",
    "speak to a human",
    "talk to human",
    "talk to a human",
    "human agent",
    "real person",
    "customer service",
    "customer support",
    "live agent",
    "call me",
    "phone number",
    "speak to someone",
    "urgent",
    "emergency",
    "immediately",
    "as soon as possible",
    "asap",
    "complaint",
    "refund",
    "chargeback",
    "fraud",
    "cancel my account",
    "legal action",
    "lawyer",
    "sue",
    "very frustrated",
    "extremely disappointed",
    "unacceptable",
]


class Chatbot:
    """
    RAG-powered customer support chatbot with conversation memory.
    """

    def __init__(self, kb, history_db: str = HISTORY_DB):
        """
        Initialize chatbot.

        Args:
            kb: KnowledgeBase instance for context retrieval.
            history_db: Path to SQLite database for conversation history.
        """
        self.kb = kb
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.company_name = os.getenv("COMPANY_NAME", "Support Team")
        self.history_db = history_db
        self._init_history_db()

    def _init_history_db(self):
        """Initialize SQLite database for conversation history."""
        conn = sqlite3.connect(self.history_db)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_session ON messages(session_id)")
        conn.commit()
        conn.close()

    def _get_history(self, session_id: str) -> list[dict]:
        """Retrieve the last N messages for a session."""
        conn = sqlite3.connect(self.history_db)
        rows = conn.execute(
            """
            SELECT role, content FROM messages
            WHERE session_id = ?
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (session_id, MAX_HISTORY_MESSAGES),
        ).fetchall()
        conn.close()

        # Return in chronological order
        return [{"role": row[0], "content": row[1]} for row in reversed(rows)]

    def _save_message(self, session_id: str, role: str, content: str):
        """Save a message to history."""
        conn = sqlite3.connect(self.history_db)
        conn.execute(
            "INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)",
            (session_id, role, content),
        )
        conn.commit()
        conn.close()

    def _check_escalation(self, message: str) -> bool:
        """
        Check if a message contains escalation triggers.

        Returns True if the message should be escalated to a human agent.
        """
        message_lower = message.lower()
        return any(trigger in message_lower for trigger in ESCALATION_TRIGGERS)

    def get_session_history(self, session_id: str) -> list[dict]:
        """
        Get full conversation history for a session.

        Returns:
            List of {role, content, created_at} dicts.
        """
        conn = sqlite3.connect(self.history_db)
        rows = conn.execute(
            "SELECT role, content, created_at FROM messages WHERE session_id = ? ORDER BY created_at",
            (session_id,),
        ).fetchall()
        conn.close()
        return [{"role": r[0], "content": r[1], "created_at": r[2]} for r in rows]

    def clear_session(self, session_id: str):
        """Delete conversation history for a session."""
        conn = sqlite3.connect(self.history_db)
        conn.execute("DELETE FROM messages WHERE session_id = ?", (session_id,))
        conn.commit()
        conn.close()

    def chat(self, session_id: str, user_message: str) -> dict:
        """
        Process a user message and return a response.

        Args:
            session_id: Unique identifier for the conversation session.
            user_message: The user's message.

        Returns:
            Dict with keys:
            - reply (str): The chatbot's response
            - escalate (bool): Whether to escalate to a human agent
            - sources (list): Sources used from the knowledge base
        """
        # Check for immediate escalation triggers first
        should_escalate = self._check_escalation(user_message)

        # Search knowledge base for relevant context
        kb_results = self.kb.search(user_message, k=5)
        sources = list({r["source"] for r in kb_results if r.get("source")})

        # Build context from KB results
        if kb_results:
            context_parts = []
            for i, result in enumerate(kb_results, 1):
                source_note = f" (Source: {result['source']})" if result.get("source") else ""
                context_parts.append(f"[{i}] {result['text']}{source_note}")
            context_text = "\n\n".join(context_parts)
        else:
            context_text = "No specific knowledge base context found for this query."

        # Get conversation history
        history = self._get_history(session_id)

        # Build the system prompt
        escalation_email = os.getenv("ESCALATION_EMAIL", "support@company.com")
        system_prompt = f"""You are a helpful customer support agent for {self.company_name}.

Your job is to answer customer questions accurately and helpfully based on the provided context.

Guidelines:
- Answer questions using the provided knowledge base context
- If the context doesn't contain the answer, be honest: say you don't have that information and suggest they contact support at {escalation_email}
- Keep responses concise and friendly (2-4 sentences for simple questions)
- Do not make up information not in the context
- If the customer seems frustrated or asks for a human, acknowledge their concern warmly
- Always be empathetic and solution-focused

Knowledge Base Context:
{context_text}"""

        # Build messages array
        messages = [{"role": "system", "content": system_prompt}]
        messages.extend(history)
        messages.append({"role": "user", "content": user_message})

        # Call OpenAI
        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                max_tokens=500,
                temperature=0.3,  # Lower temp for more consistent support responses
            )
            reply = response.choices[0].message.content.strip()
        except Exception as e:
            reply = f"I'm sorry, I'm having trouble responding right now. Please contact our support team at {escalation_email}."
            should_escalate = True

        # Check if the AI response itself suggests escalation
        reply_lower = reply.lower()
        ai_escalation_signals = [
            "contact our support",
            "reach out to our team",
            "i don't have that information",
            "i'm unable to",
            "i cannot",
            "please email",
            "please call",
        ]
        if any(signal in reply_lower for signal in ai_escalation_signals):
            should_escalate = True

        # Save to history
        self._save_message(session_id, "user", user_message)
        self._save_message(session_id, "assistant", reply)

        # Add escalation message if needed
        if should_escalate:
            escalation_note = (
                f"\n\n---\n*Connecting you to a human agent. "
                f"You can also email us directly at {escalation_email}.*"
            )
            reply_with_note = reply + escalation_note
        else:
            reply_with_note = reply

        return {
            "reply": reply_with_note,
            "escalate": should_escalate,
            "sources": sources,
            "session_id": session_id,
        }
