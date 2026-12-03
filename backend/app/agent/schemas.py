from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class ToolResult(BaseModel):
    tool: str
    status: Literal['success', 'error']
    data: dict[str, Any] = Field(default_factory=dict)
    message: str = ''


class InvestigationRequest(BaseModel):
    transaction_id: str = Field(..., description='Transaction ID to investigate')
    max_iterations: int = Field(default=6, ge=1, le=10)
    max_tool_calls: int = Field(default=10, ge=1, le=20)


class InvestigationResponse(BaseModel):
    transaction_id: str
    risk_level: str
    fraud_probability: float
    summary: str
    evidence: list[dict[str, Any]] = Field(default_factory=list)
    historical_analysis: dict[str, Any] = Field(default_factory=dict)
    recommended_action: str
    investigation_trace: list[str] = Field(default_factory=list)
    investigation_id: str | None = None
