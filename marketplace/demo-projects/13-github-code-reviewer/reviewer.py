"""
Main entry point for the AI Code Reviewer GitHub Action.
Run via: python reviewer.py
Required env vars: GITHUB_TOKEN, OPENAI_API_KEY, PR_NUMBER, REPO
"""

import os
import sys
from pathlib import Path
from dotenv import load_dotenv

import config
import github_client
import ai_reviewer

load_dotenv()


def main():
    # ─── Load configuration ────────────────────────────────────────────────────
    github_token = os.getenv("GITHUB_TOKEN")
    openai_api_key = os.getenv("OPENAI_API_KEY")
    pr_number_str = os.getenv("PR_NUMBER")
    repo = os.getenv("REPO")

    missing = []
    if not github_token:
        missing.append("GITHUB_TOKEN")
    if not openai_api_key:
        missing.append("OPENAI_API_KEY")
    if not pr_number_str:
        missing.append("PR_NUMBER")
    if not repo:
        missing.append("REPO")

    if missing:
        print(f"Error: Missing required environment variables: {', '.join(missing)}")
        sys.exit(1)

    pr_number = int(pr_number_str)
    os.environ["OPENAI_API_KEY"] = openai_api_key  # for openai client

    print(f"Starting AI review for PR #{pr_number} in {repo}")
    print(f"Severity threshold: {config.REVIEW_SEVERITY_THRESHOLD}")

    # ─── Fetch PR info ─────────────────────────────────────────────────────────
    try:
        pr_info = github_client.get_pr_info(repo, pr_number, github_token)
        print(f"PR: {pr_info['title']} by @{pr_info['author']}")
        print(f"Changes: +{pr_info['additions']} -{pr_info['deletions']} across {pr_info['changed_files']} files")
    except Exception as e:
        print(f"Warning: Could not fetch PR info: {e}")
        pr_info = {"title": "Unknown", "author": "Unknown", "head_sha": ""}

    # ─── Fetch diff ────────────────────────────────────────────────────────────
    try:
        files = github_client.get_pr_diff(repo, pr_number, github_token)
    except Exception as e:
        print(f"Fatal: Could not fetch PR diff: {e}")
        sys.exit(1)

    if not files:
        print("No reviewable files found in this PR.")
        github_client.post_pr_comment(
            repo, pr_number, github_token,
            "## 🤖 AI Code Review\n\nNo reviewable files found in this PR."
        )
        return

    # ─── Filter files ──────────────────────────────────────────────────────────
    supported_files = [
        f for f in files
        if Path(f["filename"]).suffix.lower() in config.SUPPORTED_EXTENSIONS
        and f.get("patch")
    ]

    if not supported_files:
        exts = ", ".join(config.SUPPORTED_EXTENSIONS)
        print(f"No supported files changed. Supported: {exts}")
        return

    # Apply file limit
    if len(supported_files) > config.MAX_FILES_PER_PR:
        print(f"Too many files ({len(supported_files)}). Reviewing top {config.MAX_FILES_PER_PR}.")
        supported_files = supported_files[:config.MAX_FILES_PER_PR]

    print(f"Reviewing {len(supported_files)} file(s)...")

    # ─── Review each file ──────────────────────────────────────────────────────
    file_reviews = []
    all_issues = []

    for file in supported_files:
        filename = file["filename"]
        print(f"  Reviewing {filename}...")

        review = ai_reviewer.review_file(filename, file["patch"])
        file_reviews.append({"filename": filename, "review": review})

        # Track all issues for summary
        for issue in review.get("issues", []):
            all_issues.append({**issue, "filename": filename})

        # Post individual file comment
        comment_body = ai_reviewer.format_review_comment(filename, review)
        try:
            github_client.post_pr_comment(
                repo, pr_number, github_token, comment_body
            )
            print(f"    Score: {review['score']}/10, Issues: {len(review['issues'])}")
        except Exception as e:
            print(f"    Warning: Could not post comment for {filename}: {e}")

    # ─── Post overall summary ──────────────────────────────────────────────────
    summary_comment = _build_summary_comment(file_reviews, all_issues, pr_info)
    try:
        github_client.post_pr_comment(repo, pr_number, github_token, summary_comment)
        print("Posted overall summary comment.")
    except Exception as e:
        print(f"Warning: Could not post summary comment: {e}")

    print("AI review complete!")


def _build_summary_comment(
    file_reviews: list[dict],
    all_issues: list[dict],
    pr_info: dict,
) -> str:
    """Build the overall PR summary comment."""

    if not file_reviews:
        return "## 🤖 AI Code Review Summary\n\nNo files reviewed."

    scores = [r["review"]["score"] for r in file_reviews]
    avg_score = sum(scores) / len(scores)
    overall_label = config.score_label(int(avg_score))

    # Top 3 issues by severity
    severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    sorted_issues = sorted(
        all_issues,
        key=lambda x: severity_order.get(x.get("severity", "low"), 3),
    )
    top_issues = sorted_issues[:3]

    lines = [
        "## 🤖 AI Code Review — Summary",
        "",
        f"**Overall Score:** {avg_score:.1f}/10 — {overall_label}",
        f"**Files Reviewed:** {len(file_reviews)}",
        f"**Total Issues Found:** {len(all_issues)}",
        "",
        "### Files Reviewed",
        "",
        "| File | Score | Issues |",
        "|------|-------|--------|",
    ]

    for fr in file_reviews:
        name = fr["filename"]
        score = fr["review"]["score"]
        issue_count = len(fr["review"]["issues"])
        score_emoji = "🟢" if score >= 8 else "🟡" if score >= 5 else "🔴"
        lines.append(f"| `{name}` | {score_emoji} {score}/10 | {issue_count} |")

    if top_issues:
        lines.extend(["", "### Top Issues", ""])
        for issue in top_issues:
            severity = issue.get("severity", "medium")
            emoji = config.SEVERITY_EMOJI.get(severity, "⚠️")
            fname = issue.get("filename", "")
            msg = issue.get("message", "")
            lines.append(f"- {emoji} **{fname}**: {msg}")

    # Encouragement for great PRs
    if avg_score >= config.SCORE_EXCELLENT:
        lines.extend([
            "",
            "---",
            "🎉 **Excellent work!** This is high-quality code with minimal issues. Well done!",
        ])
    elif avg_score >= config.SCORE_GOOD:
        lines.extend([
            "",
            "---",
            "👍 Good code with minor issues. Address the findings above and this is ready to merge.",
        ])

    lines.extend([
        "",
        "---",
        "*🤖 Generated by AI Code Reviewer | [Configure](https://github.com/marketplace/actions)*",
    ])

    return "\n".join(lines)


if __name__ == "__main__":
    main()
