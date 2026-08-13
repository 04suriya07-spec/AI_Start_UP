"""
Core summarization logic for YouTube videos.
Handles transcript fetching, chunking, and AI summarization.
"""

import re
import json
from typing import Optional
from openai import OpenAI
from youtube_transcript_api import YouTubeTranscriptApi, NoTranscriptFound, TranscriptsDisabled
from dotenv import load_dotenv

load_dotenv()

client = OpenAI()

SUMMARY_SCHEMA = {
    "type": "object",
    "properties": {
        "tldr": {
            "type": "string",
            "description": "A 2-3 sentence plain-English summary of the entire video"
        },
        "key_points": {
            "type": "array",
            "items": {"type": "string"},
            "description": "5-8 key points covered in the video, each 1 sentence"
        },
        "main_takeaways": {
            "type": "array",
            "items": {"type": "string"},
            "description": "3-5 actionable takeaways or lessons the viewer should remember"
        },
        "notable_quotes": {
            "type": "array",
            "items": {"type": "string"},
            "description": "2-4 memorable or insightful quotes from the video (exact or paraphrased)"
        }
    },
    "required": ["tldr", "key_points", "main_takeaways", "notable_quotes"]
}


def extract_video_id(url: str) -> Optional[str]:
    """Extract YouTube video ID from various URL formats."""
    patterns = [
        r"(?:v=|\/)([0-9A-Za-z_-]{11}).*",
        r"(?:youtu\.be\/)([0-9A-Za-z_-]{11})",
        r"(?:embed\/)([0-9A-Za-z_-]{11})",
        r"^([0-9A-Za-z_-]{11})$",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


def fetch_transcript(video_id: str) -> str:
    """
    Fetch the transcript for a YouTube video.
    Tries English first, then falls back to auto-generated captions.
    Returns the full transcript as a single string.
    """
    try:
        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)

        # Try manual English transcript first
        try:
            transcript = transcript_list.find_manually_created_transcript(["en", "en-US", "en-GB"])
        except Exception:
            # Fall back to auto-generated
            transcript = transcript_list.find_generated_transcript(["en", "en-US"])

        entries = transcript.fetch()
        full_text = " ".join(entry["text"] for entry in entries)
        return full_text

    except TranscriptsDisabled:
        raise ValueError("Transcripts are disabled for this video.")
    except NoTranscriptFound:
        raise ValueError("No English transcript found for this video.")
    except Exception as e:
        raise ValueError(f"Failed to fetch transcript: {str(e)}")


def chunk_text(text: str, max_chars: int = 12000) -> list[str]:
    """
    Split text into chunks that fit within token limits.
    Splits on sentence boundaries where possible.
    """
    if len(text) <= max_chars:
        return [text]

    chunks = []
    sentences = re.split(r"(?<=[.!?])\s+", text)
    current_chunk = ""

    for sentence in sentences:
        if len(current_chunk) + len(sentence) + 1 <= max_chars:
            current_chunk += (" " if current_chunk else "") + sentence
        else:
            if current_chunk:
                chunks.append(current_chunk)
            current_chunk = sentence

    if current_chunk:
        chunks.append(current_chunk)

    return chunks


def summarize_chunk(text: str, chunk_num: int, total_chunks: int) -> str:
    """Summarize a single chunk of transcript text."""
    context = f"(Part {chunk_num} of {total_chunks})" if total_chunks > 1 else ""
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "You are a skilled summarizer. Summarize the key content from this transcript segment concisely.",
            },
            {
                "role": "user",
                "content": f"Summarize this YouTube transcript segment {context}:\n\n{text}",
            },
        ],
        max_tokens=600,
    )
    return response.choices[0].message.content or ""


def summarize_with_ai(text: str) -> dict:
    """
    Generate a structured summary using GPT-4o-mini with JSON output.
    Handles long transcripts by chunking and doing a final synthesis pass.
    """
    chunks = chunk_text(text)

    # If multiple chunks, summarize each then do a final summary
    if len(chunks) > 1:
        chunk_summaries = []
        for i, chunk in enumerate(chunks):
            summary = summarize_chunk(chunk, i + 1, len(chunks))
            chunk_summaries.append(summary)
        combined_text = "\n\n---\n\n".join(chunk_summaries)
    else:
        combined_text = chunks[0]

    # Final structured summary
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": f"""You are an expert content analyst. Analyze the YouTube video transcript and return a JSON object with exactly these fields:
{json.dumps(SUMMARY_SCHEMA, indent=2)}

Be specific, insightful, and capture the actual content — not generic summaries.""",
            },
            {
                "role": "user",
                "content": f"Analyze this YouTube video transcript and provide a structured summary:\n\n{combined_text}",
            },
        ],
        max_tokens=1200,
    )

    raw = response.choices[0].message.content or "{}"
    result = json.loads(raw)

    # Ensure all required fields exist
    return {
        "tldr": result.get("tldr", "Summary not available."),
        "key_points": result.get("key_points", []),
        "main_takeaways": result.get("main_takeaways", []),
        "notable_quotes": result.get("notable_quotes", []),
    }


def summarize_video(url: str) -> dict:
    """
    Full pipeline: URL -> video ID -> transcript -> structured summary.
    Returns a dict with video_id, url, and all summary fields.
    """
    video_id = extract_video_id(url)
    if not video_id:
        raise ValueError(f"Could not extract video ID from URL: {url}")

    transcript = fetch_transcript(video_id)
    summary = summarize_with_ai(transcript)

    return {
        "video_id": video_id,
        "url": url,
        "transcript_length": len(transcript),
        **summary,
    }
