# Coding Prompts — 20 Copy-Paste Ready Prompts

---

## 1. Code Review Checklist

**Title:** Comprehensive Code Review

Review the following [LANGUAGE] code. Check for issues in these categories and provide specific, actionable feedback:

**Security:**
- SQL injection, XSS, CSRF vulnerabilities
- Hardcoded secrets or API keys
- Improper input validation
- Authentication/authorization gaps
- Insecure deserialization

**Bugs:**
- Off-by-one errors
- Null/undefined handling
- Race conditions
- Incorrect error propagation
- Edge cases not handled

**Performance:**
- N+1 query problems
- Unnecessary re-renders or re-computations
- Missing indexes
- Blocking operations
- Memory leaks

**Code Quality:**
- DRY violations (duplicated logic)
- Function/class responsibility (single responsibility)
- Naming clarity
- Magic numbers/strings
- Missing or misleading comments

**Format your response as:**
- Issue category + severity (critical/high/medium/low)
- Specific line number or code snippet
- Explanation of the problem
- Concrete fix with corrected code

Code to review:
```[LANGUAGE]
[PASTE CODE HERE]
```

**Customize:** Replace [LANGUAGE] with your language, paste code

---

## 2. Refactor Legacy Code

**Title:** Legacy Code Refactoring

Refactor the following [LANGUAGE] code to improve readability, maintainability, and performance. The code is [AGE] years old and was written before [MODERN PRACTICES/FRAMEWORK VERSION].

Apply these improvements:
- Replace [OLD PATTERN] with [MODERN EQUIVALENT] (e.g., callbacks → async/await, class components → hooks)
- Extract repeated logic into reusable functions/modules
- Improve variable and function naming
- Add TypeScript types / type hints where applicable
- Reduce function complexity (cyclomatic complexity should be < 10)
- Remove dead code
- Add JSDoc/docstrings

Requirements:
- Maintain identical behavior (don't change what it does, only how)
- Keep the same public API/interface
- Add a comment for every non-obvious refactoring decision
- Show a before/after for each major change

Original code:
```[LANGUAGE]
[PASTE LEGACY CODE]
```

Context: [WHAT THIS CODE DOES AND WHY IT MATTERS]

**Customize:** [LANGUAGE], [AGE], [WHAT THE CODE DOES], paste legacy code

---

## 3. Write Unit Tests

**Title:** Unit Test Generation

Write comprehensive unit tests for the following [LANGUAGE] function/class using [TEST FRAMEWORK]:

```[LANGUAGE]
[PASTE FUNCTION/CLASS TO TEST]
```

Generate tests that cover:
- **Happy path**: expected inputs produce expected outputs
- **Edge cases**: empty strings, zero, null/undefined, very large inputs
- **Error cases**: invalid inputs, thrown exceptions
- **Boundary conditions**: min/max values, array length edge cases
- **Async behavior** (if applicable): resolved and rejected promises

For each test:
- Descriptive test name (what behavior it verifies)
- Arrange-Act-Assert structure
- Clear assertions with meaningful failure messages
- Mock any external dependencies

Also generate:
- A test coverage report estimate (% of branches covered)
- A list of 3-5 additional tests to write if time allows

Framework: [Jest/pytest/go test/JUnit], Language: [LANGUAGE]

**Customize:** [LANGUAGE], [TEST FRAMEWORK], paste the function/class to test

---

## 4. Generate API Documentation

**Title:** API Endpoint Documentation

Generate complete API documentation for the following [LANGUAGE] API endpoint(s):

```[LANGUAGE]
[PASTE ENDPOINT CODE]
```

Generate documentation in [FORMAT: OpenAPI 3.0 YAML / Markdown / JSDoc] that includes:

For each endpoint:
- HTTP method and path
- Summary and description
- Authentication requirements
- Request parameters (path, query, header)
- Request body schema with property descriptions and types
- Response schemas (200, 400, 401, 403, 404, 422, 500)
- Request/response examples (real, realistic data)
- Rate limiting notes
- Deprecation warnings if applicable

Also generate:
- Curl example for each endpoint
- Python/JavaScript SDK snippet for each endpoint
- Changelog entry for this endpoint

**Customize:** [LANGUAGE], [FORMAT], paste endpoint code

---

## 5. Debug Error Message

**Title:** Debug This Error

I'm getting the following error in my [LANGUAGE] application:

```
[PASTE FULL ERROR MESSAGE AND STACK TRACE]
```

Context:
- Language/runtime version: [VERSION]
- Framework: [FRAMEWORK AND VERSION]
- What I was doing when this happened: [ACTION]
- What I've already tried: [ATTEMPTED FIXES]

Please:
1. Explain what this error means in plain English
2. Identify the root cause (not just the symptom)
3. Provide the fix with corrected code
4. Explain why the fix works
5. Suggest how to prevent this class of error in the future
6. If it's environment-specific, list what to check

Relevant code (the function/file where the error originates):
```[LANGUAGE]
[PASTE RELEVANT CODE]
```

**Customize:** [LANGUAGE], [VERSION], [FRAMEWORK], paste error and relevant code

---

## 6. Architecture Review

**Title:** System Architecture Review

Review the following system architecture for a [SYSTEM TYPE — e.g., "SaaS web app", "microservices backend"]:

[DESCRIBE OR PASTE ARCHITECTURE DIAGRAM/DESCRIPTION]

Evaluate and provide recommendations for:

**Scalability:**
- Bottlenecks under high load
- Horizontal vs. vertical scaling options
- Caching strategies (what to cache, where)

**Reliability:**
- Single points of failure
- Failover and redundancy gaps
- Disaster recovery considerations

**Security:**
- Attack surface analysis
- Data in transit and at rest
- Authentication/authorization architecture

**Maintainability:**
- Service coupling and cohesion
- Deployment complexity
- Monitoring and observability gaps

**Cost:**
- Over-engineered components for current scale
- Cost optimization opportunities

For each issue: Priority (Critical/High/Medium/Low), Current state, Recommended change, Estimated effort.

Scale: [CURRENT USERS/REQUESTS PER SECOND], Team size: [TEAM SIZE]

**Customize:** [SYSTEM TYPE], [ARCHITECTURE DESCRIPTION], [SCALE], [TEAM SIZE]

---

## 7. Database Schema Design

**Title:** Database Schema Design

Design a normalized database schema for [APPLICATION TYPE] with the following requirements:

Entities needed: [LIST MAIN ENTITIES]
Key relationships: [DESCRIBE RELATIONSHIPS]
Query patterns: [LIST TOP 5 QUERIES THE APP NEEDS]
Expected scale: [ROWS PER TABLE AT MATURITY]
Database: [PostgreSQL / MySQL / MongoDB / SQLite]

Provide:
1. ER diagram in text format (ASCII or Mermaid)
2. CREATE TABLE statements with:
   - Appropriate data types (with reasoning)
   - Primary keys (UUID vs auto-increment — recommendation + reasoning)
   - Foreign keys with ON DELETE behavior
   - Indexes (justify each one with the query it supports)
   - Constraints (NOT NULL, UNIQUE, CHECK)
3. Sample INSERT statements (realistic seed data)
4. The 5 key queries written as optimized SQL
5. Common mistakes to avoid for this schema
6. Migration strategy if adding to an existing database

**Customize:** [APPLICATION TYPE], [ENTITIES], [RELATIONSHIPS], [QUERY PATTERNS], [DATABASE]

---

## 8. Performance Optimization

**Title:** Performance Optimization Audit

Analyze this [LANGUAGE] code for performance issues and optimize it:

```[LANGUAGE]
[PASTE CODE]
```

Current performance: [DESCRIBE THE PROBLEM — e.g., "This takes 8 seconds for 10,000 records"]
Performance target: [e.g., "Under 500ms for 10,000 records"]

Identify and fix:
- Algorithmic complexity issues (O(n²) → O(n log n))
- Database query optimization (N+1 queries, missing indexes)
- Caching opportunities
- Unnecessary loops or iterations
- Memory allocation inefficiencies
- I/O blocking operations
- Expensive function calls in hot paths

For each optimization:
- Before code snippet
- After code snippet
- Expected speedup (rough estimate)
- Why this works

Also provide:
- How to measure the improvement (profiling command)
- Further reading on the technique used

**Customize:** [LANGUAGE], [PERFORMANCE PROBLEM], [PERFORMANCE TARGET], paste code

---

## 9. Security Audit

**Title:** Security Vulnerability Audit

Perform a security audit of this [LANGUAGE] [COMPONENT TYPE — e.g., "authentication module", "API endpoint", "file upload handler"]:

```[LANGUAGE]
[PASTE CODE]
```

Check for OWASP Top 10 vulnerabilities and language-specific security issues:

1. Injection (SQL, NoSQL, command injection)
2. Broken authentication (session management, password storage)
3. Sensitive data exposure (logging PII, insecure storage)
4. XXE, SSRF vulnerabilities
5. Broken access control (authorization flaws)
6. Security misconfiguration (CORS, CSP headers)
7. XSS vulnerabilities
8. Insecure dependencies (flag known vulnerable packages)
9. Logging and monitoring gaps
10. Business logic vulnerabilities

For each finding:
- CVSS severity score (estimate)
- Exploit scenario (how would an attacker use this?)
- Remediation code

**Customize:** [LANGUAGE], [COMPONENT TYPE], paste code

---

## 10. Create README

**Title:** Professional README Generator

Write a comprehensive README.md for [PROJECT NAME], a [BRIEF DESCRIPTION].

Include these sections:

```markdown
# Project Name

Badges: build status, coverage, version, license

## What It Does (2-3 sentences)

## Demo (gif placeholder / screenshot description)

## Quick Start (< 5 commands to get running)

## Installation
- Prerequisites
- Step-by-step install

## Configuration
- Environment variables table: | Variable | Required | Default | Description |

## Usage
- Common use cases with code examples
- CLI reference (if applicable)

## API Reference (if applicable)
- Key functions/endpoints

## Architecture
- Brief overview + diagram description

## Contributing
- How to set up dev environment
- PR process

## Testing
- How to run tests

## License
```

Project details: [PROJECT NAME], [LANGUAGE], [WHAT IT DOES], [KEY DEPENDENCIES]

**Customize:** [PROJECT NAME], [DESCRIPTION], [LANGUAGE], [DEPENDENCIES], [LICENSE]

---

## 11. Design Patterns Implementation

**Title:** Implement a Design Pattern

Implement the [DESIGN PATTERN] pattern in [LANGUAGE] for this use case: [USE CASE].

Provide:
1. When to use this pattern (and when NOT to use it)
2. The pattern implemented cleanly for the given use case
3. How it compares to an implementation without the pattern
4. Unit tests for the pattern
5. Common pitfalls when implementing this pattern
6. A real-world example from a well-known codebase

Pattern: [e.g., Observer, Strategy, Repository, Factory, Singleton]
Use case: [e.g., "notifying multiple services when a user signs up"]
Language: [LANGUAGE]

**Customize:** [DESIGN PATTERN], [USE CASE], [LANGUAGE]

---

## 12. Convert Code Between Languages

**Title:** Language Migration

Convert this [SOURCE LANGUAGE] code to idiomatic [TARGET LANGUAGE]:

```[SOURCE LANGUAGE]
[PASTE CODE]
```

Requirements:
- Use [TARGET LANGUAGE] idioms and conventions (not a direct translation)
- Follow [TARGET LANGUAGE] naming conventions and project structure
- Replace [SOURCE LANGUAGE] libraries with [TARGET LANGUAGE] equivalents
- Add appropriate type annotations
- Write equivalent tests in [TARGET TEST FRAMEWORK]
- Note any behavior differences in the conversion

Also provide:
- A migration checklist for converting the rest of the codebase
- Libraries in [TARGET LANGUAGE] that replace [SOURCE LANGUAGE] ecosystem tools used

Source: [SOURCE LANGUAGE], Target: [TARGET LANGUAGE]

**Customize:** [SOURCE LANGUAGE], [TARGET LANGUAGE], paste code

---

## 13. Create a CLI Tool

**Title:** Build a CLI Application

Build a complete CLI tool called [TOOL NAME] in [LANGUAGE] that [DOES WHAT].

Requirements:
- Commands: [LIST COMMANDS, e.g., "init, add, list, remove, status"]
- Each command should have: description, options/flags, examples
- Output: colored terminal output with clear error messages
- Config file support: read from `~/.toolname` or local `.toolname.json`
- Help text for every command (`--help` flag)
- Version flag (`--version`)

Generate:
1. Full source code with good error handling
2. `--help` output for each command
3. README section for CLI usage
4. Installation instructions (homebrew formula concept, npm package, etc.)

Framework suggestions: [Click (Python) / Commander.js (Node) / Cobra (Go) / Clap (Rust)]
Tool purpose: [DETAILED PURPOSE]

**Customize:** [TOOL NAME], [LANGUAGE], [COMMANDS], [FRAMEWORK]

---

## 14. Write a Data Pipeline

**Title:** ETL Data Pipeline

Write a [LANGUAGE] data pipeline that:
1. Extracts data from [SOURCE — e.g., "PostgreSQL database / CSV files / REST API"]
2. Transforms it by [TRANSFORMATIONS — e.g., "normalizing dates, removing duplicates, joining with reference data"]
3. Loads it into [DESTINATION — e.g., "BigQuery / S3 / another database"]

Requirements:
- Handle [VOLUME] records per run
- Run [SCHEDULE — e.g., "daily" / "on-demand"]
- Idempotent (safe to re-run without duplicating data)
- Error handling: log failures, continue processing, report at end
- Incremental processing (only process new/changed records)
- Progress tracking

Include:
- Configuration via environment variables
- Dry-run mode (--dry-run flag)
- Unit tests for transformation logic

**Customize:** [LANGUAGE], [SOURCE], [TRANSFORMATIONS], [DESTINATION], [VOLUME]

---

## 15. Implement Authentication

**Title:** Implement Auth System

Implement a complete authentication system for a [FRAMEWORK — e.g., "FastAPI / Express / Django"] application.

Include:
- User registration (email + password, hash with bcrypt/argon2)
- Login endpoint (returns JWT access + refresh token)
- Token refresh endpoint
- Logout (invalidate refresh token)
- Password reset flow (email token)
- Protected route middleware/decorator
- Rate limiting on auth endpoints

Security requirements:
- Passwords: [ALGORITHM] hashing with salt
- JWTs: [EXPIRY] access token, [EXPIRY] refresh token stored in httpOnly cookie
- Rate limiting: 5 failed attempts → 15 min lockout
- Email verification before first login

Database: [DATABASE], Framework: [FRAMEWORK], Language: [LANGUAGE]

**Customize:** [FRAMEWORK], [DATABASE], [TOKEN EXPIRY TIMES], [LANGUAGE]

---

## 16. GraphQL Schema Design

**Title:** GraphQL Schema + Resolvers

Design a GraphQL schema for [APPLICATION TYPE] and implement the resolvers.

Domain entities: [LIST ENTITIES]
Required operations:
- Queries: [LIST KEY QUERIES]
- Mutations: [LIST KEY MUTATIONS]
- Subscriptions (if real-time needed): [LIST]

Provide:
1. Full schema definition (SDL format)
2. TypeScript types generated from schema
3. Resolver implementations with:
   - DataLoader for N+1 problem prevention
   - Error handling with custom error types
   - Input validation
   - Authorization checks
4. Example queries and mutations
5. Pagination implementation (cursor-based recommended)

Framework: [Apollo Server / Strawberry / gqlgen / etc.]
Database: [DATABASE]

**Customize:** [APPLICATION TYPE], [ENTITIES], [QUERIES], [MUTATIONS], [FRAMEWORK]

---

## 17. Docker + CI/CD Setup

**Title:** Containerization and CI/CD Pipeline

Create a complete Docker + CI/CD setup for a [LANGUAGE/FRAMEWORK] application.

Deliverables:
1. **Dockerfile** (multi-stage, production-optimized):
   - Build stage: install dependencies, compile
   - Runtime stage: minimal base image, non-root user
   - Health check
   - Correct signal handling

2. **docker-compose.yml** (local development):
   - App + database + cache services
   - Volume mounts for hot reload
   - Environment variable management

3. **GitHub Actions workflow** (.github/workflows/ci.yml):
   - On push to main: lint → test → build → push to registry
   - On PR: lint + test only
   - Caching dependencies for speed
   - Security scanning (trivy or similar)

4. **.dockerignore** file

Application: [LANGUAGE/FRAMEWORK], Database: [DATABASE], Registry: [Docker Hub / ECR / GCR]

**Customize:** [LANGUAGE/FRAMEWORK], [DATABASE], [REGISTRY], [ENVIRONMENT VARIABLES]

---

## 18. Webhook Handler

**Title:** Secure Webhook Handler

Implement a secure webhook handler in [LANGUAGE/FRAMEWORK] for receiving webhooks from [SERVICE — e.g., "Stripe / GitHub / Shopify"].

Include:
- Signature verification (HMAC-SHA256 with secret)
- Idempotency (deduplicate events by event ID)
- Event type routing (handle different event types)
- Async processing (accept webhook quickly, process in background)
- Retry handling (understand idempotent vs. non-idempotent events)
- Error logging with enough context to debug
- Dead letter queue for failed processing

For [SERVICE], implement these specific events: [LIST EVENTS]

Also include:
- How to test webhooks locally (ngrok setup)
- How to replay failed events

Service: [SERVICE], Language: [LANGUAGE], Framework: [FRAMEWORK]

**Customize:** [SERVICE], [EVENTS TO HANDLE], [LANGUAGE], [FRAMEWORK]

---

## 19. Implement Rate Limiting

**Title:** API Rate Limiting Implementation

Implement rate limiting middleware for a [LANGUAGE] [FRAMEWORK] API.

Requirements:
- Algorithm: [Token bucket / Sliding window / Fixed window — recommend one with reasoning]
- Limits: [X requests per minute per IP, Y per hour per API key]
- Storage: [Redis / in-memory for development]
- Response: 429 status with Retry-After header, X-RateLimit-* headers
- Different limits for: authenticated users, unauthenticated, admin roles
- Graceful degradation (if Redis is down, don't block all traffic)

Include:
- Middleware code
- Redis schema for rate limit counters
- Configuration to tune limits without code changes
- Load testing script to verify limits work
- Monitoring: which endpoints are hitting limits

Language: [LANGUAGE], Framework: [FRAMEWORK], Rate limits: [YOUR DESIRED LIMITS]

**Customize:** [LANGUAGE], [FRAMEWORK], [RATE LIMITS], [STORAGE BACKEND]

---

## 20. Code Documentation Generator Prompt

**Title:** Generate Code Documentation

Add complete documentation to the following undocumented [LANGUAGE] codebase:

```[LANGUAGE]
[PASTE CODE]
```

Add:
1. **File-level docstring**: what the module does, main exports, author, version
2. **Function/method docstrings** (Google/NumPy/JSDoc style):
   - Brief description (1 sentence)
   - Args: name, type, description, default value, constraints
   - Returns: type and description
   - Raises: exception types and when they're raised
   - Example usage
3. **Inline comments** for:
   - Non-obvious algorithm steps
   - Magic numbers (explain the value)
   - Workarounds (explain WHY, not WHAT)
   - Complex regex patterns
4. **Type annotations** if missing
5. **TODO/FIXME comments** where you spot issues worth addressing later

Do NOT add comments that just restate the code (e.g., `# increment counter` above `i += 1`).

**Customize:** [LANGUAGE], [DOCSTRING STYLE — Google/NumPy/JSDoc], paste code
