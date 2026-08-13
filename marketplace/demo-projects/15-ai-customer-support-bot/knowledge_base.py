"""
RAG Knowledge Base
Stores and retrieves company knowledge using FAISS vector search and OpenAI embeddings.
"""

import os
import json
import sqlite3
import pickle
import hashlib
from pathlib import Path
from typing import Optional

import numpy as np
import faiss
import httpx
from bs4 import BeautifulSoup
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

EMBEDDING_MODEL = "text-embedding-3-small"
EMBEDDING_DIM = 1536
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
INDEX_PATH = "kb_index.faiss"
METADATA_DB = "kb_metadata.db"


class KnowledgeBase:
    """
    Vector knowledge base using FAISS + OpenAI embeddings.
    Supports ingesting text, URLs, and PDFs.
    """

    def __init__(self, index_path: str = INDEX_PATH, db_path: str = METADATA_DB):
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.index_path = index_path
        self.db_path = db_path

        # Initialize or load FAISS index
        if Path(index_path).exists():
            self.index = faiss.read_index(index_path)
            print(f"Loaded FAISS index with {self.index.ntotal} vectors")
        else:
            self.index = faiss.IndexFlatL2(EMBEDDING_DIM)
            print("Created new FAISS index")

        # Initialize SQLite metadata store
        self._init_db()

    def _init_db(self):
        """Initialize SQLite database for chunk metadata."""
        conn = sqlite3.connect(self.db_path)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                faiss_id INTEGER UNIQUE,
                text TEXT NOT NULL,
                source TEXT DEFAULT '',
                chunk_hash TEXT UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        conn.close()

    def _embed(self, texts: list[str]) -> np.ndarray:
        """Generate embeddings for a list of texts."""
        response = self.client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=texts,
        )
        vectors = [item.embedding for item in response.data]
        return np.array(vectors, dtype="float32")

    def _chunk_text(self, text: str) -> list[str]:
        """
        Split text into overlapping chunks.
        Uses character-based chunking with sentence boundary awareness.
        """
        text = text.strip()
        if not text:
            return []

        chunks = []
        start = 0
        text_len = len(text)

        while start < text_len:
            end = start + CHUNK_SIZE

            if end >= text_len:
                chunks.append(text[start:])
                break

            # Try to break at a sentence boundary
            boundary = text.rfind(". ", start, end)
            if boundary == -1:
                boundary = text.rfind("\n", start, end)
            if boundary == -1 or boundary <= start:
                boundary = end

            chunk = text[start:boundary + 1].strip()
            if chunk:
                chunks.append(chunk)

            start = max(boundary - CHUNK_OVERLAP, start + 1)

        return chunks

    def add_text(self, text: str, source: str = "") -> int:
        """
        Add text to the knowledge base.

        Args:
            text: The text content to ingest.
            source: Source identifier (URL, filename, etc.)

        Returns:
            Number of chunks added.
        """
        chunks = self._chunk_text(text)
        if not chunks:
            return 0

        conn = sqlite3.connect(self.db_path)
        added = 0

        for chunk in chunks:
            chunk_hash = hashlib.md5(chunk.encode()).hexdigest()

            # Skip duplicates
            existing = conn.execute(
                "SELECT id FROM chunks WHERE chunk_hash = ?", (chunk_hash,)
            ).fetchone()
            if existing:
                continue

            # Generate embedding
            embedding = self._embed([chunk])[0]

            # Add to FAISS
            faiss_id = self.index.ntotal
            self.index.add(embedding.reshape(1, -1))

            # Store metadata
            conn.execute(
                "INSERT INTO chunks (faiss_id, text, source, chunk_hash) VALUES (?, ?, ?, ?)",
                (faiss_id, chunk, source, chunk_hash),
            )
            added += 1

        conn.commit()
        conn.close()

        if added > 0:
            self.save()
            print(f"Added {added} chunks from '{source or 'text input'}'")

        return added

    def add_url(self, url: str) -> int:
        """
        Fetch a URL and add its text content to the knowledge base.

        Args:
            url: Web page URL to ingest.

        Returns:
            Number of chunks added.
        """
        print(f"Fetching {url}...")
        try:
            with httpx.Client(timeout=30, follow_redirects=True) as client:
                response = client.get(
                    url,
                    headers={"User-Agent": "Mozilla/5.0 (compatible; KnowledgeBot/1.0)"},
                )
                response.raise_for_status()
        except httpx.HTTPError as e:
            print(f"Failed to fetch {url}: {e}")
            return 0

        # Parse HTML
        soup = BeautifulSoup(response.text, "html.parser")

        # Remove navigation, footer, scripts, styles
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()

        text = soup.get_text(separator="\n", strip=True)

        # Clean up excessive whitespace
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        text = "\n".join(lines)

        return self.add_text(text, source=url)

    def add_pdf(self, filepath: str) -> int:
        """
        Extract text from a PDF and add to the knowledge base.

        Args:
            filepath: Path to the PDF file.

        Returns:
            Number of chunks added.
        """
        try:
            import PyPDF2
        except ImportError:
            print("PyPDF2 not installed. Run: pip install PyPDF2")
            return 0

        print(f"Processing PDF: {filepath}...")
        text_parts = []

        try:
            with open(filepath, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                for i, page in enumerate(reader.pages):
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)

        except Exception as e:
            print(f"Failed to read PDF {filepath}: {e}")
            return 0

        full_text = "\n\n".join(text_parts)
        return self.add_text(full_text, source=f"pdf:{Path(filepath).name}")

    def search(self, query: str, k: int = 5) -> list[dict]:
        """
        Search the knowledge base for relevant chunks.

        Args:
            query: The search query.
            k: Number of results to return.

        Returns:
            List of dicts: {text, source, score, faiss_id}
        """
        if self.index.ntotal == 0:
            return []

        k = min(k, self.index.ntotal)
        query_embedding = self._embed([query])[0].reshape(1, -1)

        distances, indices = self.index.search(query_embedding, k)

        conn = sqlite3.connect(self.db_path)
        results = []

        for dist, idx in zip(distances[0], indices[0]):
            if idx == -1:
                continue

            row = conn.execute(
                "SELECT text, source FROM chunks WHERE faiss_id = ?", (int(idx),)
            ).fetchone()

            if row:
                results.append({
                    "text": row[0],
                    "source": row[1],
                    "score": float(dist),
                    "faiss_id": int(idx),
                })

        conn.close()
        return results

    def save(self):
        """Persist FAISS index to disk."""
        faiss.write_index(self.index, self.index_path)

    def get_stats(self) -> dict:
        """Return knowledge base statistics."""
        conn = sqlite3.connect(self.db_path)
        total_chunks = conn.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]
        sources = conn.execute(
            "SELECT DISTINCT source FROM chunks WHERE source != ''"
        ).fetchall()
        conn.close()

        return {
            "total_chunks": total_chunks,
            "faiss_vectors": self.index.ntotal,
            "sources": [s[0] for s in sources],
        }
