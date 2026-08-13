"""
Pydantic models for the SEO audit tool.
"""
from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, HttpUrl


CheckStatus = Literal["pass", "fail", "warning"]
Priority = Literal["high", "medium", "low"]
Effort = Literal["easy", "medium", "hard"]
Impact = Literal["high", "medium", "low"]


class AuditCheck(BaseModel):
    name: str
    status: CheckStatus
    value: str              # Human-readable observed value, e.g. "58 characters"
    message: str            # Explanation of pass / fail / warning


class AuditResult(BaseModel):
    url: str
    score: int              # 0–100
    checks: list[AuditCheck]
    load_time_ms: int
    word_count: int


class Recommendation(BaseModel):
    priority: Priority
    title: str
    description: str
    effort: Effort
    impact: Impact


class FullReport(BaseModel):
    audit: AuditResult
    recommendations: list[Recommendation]
