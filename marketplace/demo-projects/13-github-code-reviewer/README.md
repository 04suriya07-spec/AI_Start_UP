# AI GitHub Code Reviewer

A GitHub Action that automatically reviews every pull request using GPT-4o. Posts line-by-line feedback with severity ratings, code suggestions, and an overall PR score.

## What It Does

- Reviews PR diffs for: security vulnerabilities, bugs, performance issues, code style, improvements
- Posts individual file review comments with severity-colored indicators
- Adds an overall summary with a files table and top 3 issues
- Scores each file 0-10 with a visual indicator bar
- Supports 10 languages: Python, TypeScript, JavaScript, Go, Java, Rust, C/C++

## Installation

### 1. Copy the workflow file

Copy `.github/workflows/ai-review.yml` to your repository at the same path.

### 2. Add the reviewer files

Copy these files to your repository root:
```
reviewer.py
ai_reviewer.py
github_client.py
config.py
requirements.txt
```

### 3. Set GitHub Secrets

In your repository: **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Value |
|--------|-------|
| `OPENAI_API_KEY` | Your OpenAI API key from [platform.openai.com](https://platform.openai.com) |

`GITHUB_TOKEN` is automatically provided by GitHub Actions — no setup needed.

### 4. Open a Pull Request

The action triggers automatically on every `opened` or `synchronize` PR event.

---

## Example Review Output

```
## 🤖 AI Review: `src/auth/login.py`

**Score:** 6/10 🟩🟩🟩⬜⬜ — Good

**Summary:** Authentication logic is mostly solid but has a SQL injection vulnerability and missing rate limiting.

### Issues Found (2)

#### 🚨 Security (line 42)
> Raw user input is concatenated into SQL query — vulnerable to SQL injection attack.

**Suggestion:** Use parameterized queries: `cursor.execute('SELECT * FROM users WHERE email = ?', (email,))`

#### ⚠️ Performance
> Database connection is opened on every request instead of using a connection pool.

**Suggestion:** Use SQLAlchemy connection pooling or a context manager to reuse connections.
```

---

## Configuration

Edit `config.py` or set environment variables to customize behavior:

| Variable | Default | Description |
|----------|---------|-------------|
| `REVIEW_SEVERITY_THRESHOLD` | `medium` | Minimum severity to report: `low`, `medium`, `high`, `critical` |
| `MAX_FILES_PER_PR` | `10` | Max files to review per PR (cost control) |
| `MAX_LINES_PER_FILE` | `500` | Max diff lines per file (cost control) |

### In the workflow file:
```yaml
- name: Run AI Review
  run: python reviewer.py
  env:
    REVIEW_SEVERITY_THRESHOLD: high   # Only report high/critical issues
    MAX_FILES_PER_PR: 5               # Review only first 5 files
```

---

## Supported Languages

Python · TypeScript · JavaScript · Go · Java · Rust · C · C++

To add more languages, edit `SUPPORTED_EXTENSIONS` in `config.py`:
```python
SUPPORTED_EXTENSIONS = [".py", ".ts", ".go", ...]  # Add ".rb", ".php", etc.
```

---

## Pricing Estimate

Using **GPT-4o** (higher quality than mini for code review):
- ~500 lines of diff ≈ ~2,000 tokens
- Cost: ~$0.01 per file reviewed
- A typical PR with 5 files ≈ **$0.05**
- 100 PRs/month ≈ **$5-25/month** depending on PR size

To reduce costs:
1. Set `REVIEW_SEVERITY_THRESHOLD=high` to skip minor issues
2. Reduce `MAX_FILES_PER_PR` to 3-5
3. Switch to `gpt-4o-mini` in `ai_reviewer.py` (lower quality but 95% cheaper)

---

## Running Locally

```bash
pip install -r requirements.txt

export GITHUB_TOKEN=ghp_your_token
export OPENAI_API_KEY=sk-your-key
export PR_NUMBER=123
export REPO=owner/repo

python reviewer.py
```

---

## Files

| File | Description |
|------|-------------|
| `reviewer.py` | Main script — orchestrates the review |
| `ai_reviewer.py` | GPT-4o review logic and comment formatting |
| `github_client.py` | GitHub REST API client |
| `config.py` | Configuration and constants |
| `.github/workflows/ai-review.yml` | GitHub Actions workflow |
