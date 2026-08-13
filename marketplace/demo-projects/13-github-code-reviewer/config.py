"""
Configuration for AI Code Reviewer.
All settings can be overridden via environment variables.
"""

import os

# File types the reviewer will analyze
SUPPORTED_EXTENSIONS = [
    ".py",   # Python
    ".ts",   # TypeScript
    ".tsx",  # TypeScript React
    ".js",   # JavaScript
    ".jsx",  # JavaScript React
    ".go",   # Go
    ".java", # Java
    ".rs",   # Rust
    ".cpp",  # C++
    ".c",    # C
]

# Safety limits to control cost and token usage
MAX_FILES_PER_PR = int(os.getenv("MAX_FILES_PER_PR", "10"))
MAX_LINES_PER_FILE = int(os.getenv("MAX_LINES_PER_FILE", "500"))

# Severity threshold: "low", "medium", "high", "critical"
# Only issues at or above this level are reported
REVIEW_SEVERITY_THRESHOLD = os.getenv("REVIEW_SEVERITY_THRESHOLD", "medium")

SEVERITY_ORDER = {"low": 0, "medium": 1, "high": 2, "critical": 3}

def is_above_threshold(severity: str) -> bool:
    """Check if a severity level meets the configured threshold."""
    return SEVERITY_ORDER.get(severity, 0) >= SEVERITY_ORDER.get(REVIEW_SEVERITY_THRESHOLD, 1)

# Emoji mapping for severity levels in markdown output
SEVERITY_EMOJI = {
    "low": "💡",
    "medium": "⚠️",
    "high": "🔴",
    "critical": "🚨",
}

# Score thresholds for overall assessment
SCORE_EXCELLENT = 8   # >= 8: "Excellent work"
SCORE_GOOD = 6        # >= 6: "Good code with minor issues"
SCORE_NEEDS_WORK = 4  # >= 4: "Several issues to address"
                      #  < 4: "Significant issues found"

def score_label(score: int) -> str:
    if score >= SCORE_EXCELLENT:
        return "Excellent"
    elif score >= SCORE_GOOD:
        return "Good"
    elif score >= SCORE_NEEDS_WORK:
        return "Needs Work"
    else:
        return "Significant Issues"
