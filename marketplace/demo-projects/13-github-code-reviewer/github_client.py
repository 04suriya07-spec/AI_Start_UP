"""
GitHub API client for fetching PR diffs and posting review comments.
Uses httpx for async-capable HTTP requests.
"""

from typing import Optional
import httpx

GITHUB_API = "https://api.github.com"


def get_pr_diff(repo: str, pr_number: int, token: str) -> list[dict]:
    """
    Fetch the diff for a pull request.

    Args:
        repo: Repository in format "owner/repo"
        pr_number: Pull request number
        token: GitHub personal access token or GITHUB_TOKEN

    Returns:
        List of file dicts:
        {
            filename: str,
            patch: str (the diff),
            additions: int,
            deletions: int,
            status: str ("modified", "added", "removed", etc.)
        }
    """
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    with httpx.Client(headers=headers, timeout=30) as client:
        response = client.get(
            f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}/files",
            params={"per_page": 100},
        )
        response.raise_for_status()
        files = response.json()

    return [
        {
            "filename": f["filename"],
            "patch": f.get("patch", ""),
            "additions": f.get("additions", 0),
            "deletions": f.get("deletions", 0),
            "status": f.get("status", "modified"),
        }
        for f in files
        if f.get("patch")  # Skip binary files or files with no diff
    ]


def get_pr_info(repo: str, pr_number: int, token: str) -> dict:
    """
    Fetch pull request metadata.

    Returns:
        Dict with head commit SHA, title, author, etc.
    """
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    with httpx.Client(headers=headers, timeout=30) as client:
        response = client.get(
            f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}",
        )
        response.raise_for_status()
        data = response.json()

    return {
        "title": data["title"],
        "author": data["user"]["login"],
        "head_sha": data["head"]["sha"],
        "base_ref": data["base"]["ref"],
        "head_ref": data["head"]["ref"],
        "additions": data["additions"],
        "deletions": data["deletions"],
        "changed_files": data["changed_files"],
    }


def post_pr_comment(
    repo: str,
    pr_number: int,
    token: str,
    body: str,
) -> dict:
    """
    Post a general comment on a pull request.

    Args:
        repo: Repository in format "owner/repo"
        pr_number: Pull request number
        token: GitHub token
        body: Markdown comment body

    Returns:
        Created comment dict from GitHub API.
    """
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    with httpx.Client(headers=headers, timeout=30) as client:
        response = client.post(
            f"{GITHUB_API}/repos/{repo}/issues/{pr_number}/comments",
            json={"body": body},
        )
        response.raise_for_status()
        return response.json()


def post_review_comment(
    repo: str,
    pr_number: int,
    token: str,
    body: str,
    commit_id: str,
    path: str,
    position: int,
) -> Optional[dict]:
    """
    Post an inline review comment on a specific line in a PR diff.

    Args:
        repo: Repository in format "owner/repo"
        pr_number: Pull request number
        token: GitHub token
        body: Markdown comment body
        commit_id: SHA of the commit to comment on
        path: File path relative to repository root
        position: Line position in the diff (1-indexed)

    Returns:
        Created comment dict, or None if posting failed.
    """
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    payload = {
        "body": body,
        "commit_id": commit_id,
        "path": path,
        "position": position,
    }

    try:
        with httpx.Client(headers=headers, timeout=30) as client:
            response = client.post(
                f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}/comments",
                json=payload,
            )
            response.raise_for_status()
            return response.json()
    except httpx.HTTPStatusError as e:
        # Inline comments can fail if position is invalid — fall back gracefully
        print(f"Warning: Could not post inline comment on {path}:{position} — {e}")
        return None
