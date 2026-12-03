from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


class EvidenceItem(BaseModel):
    source: str
    type: str
    value: Any | None = None
    description: str


class InvestigationResult(BaseModel):
    investigation_id: str = Field(...)
    transaction_id: str = Field(...)
    timestamp: datetime | str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    tools_used: list[str] = Field(default_factory=list)
    evidence: list[EvidenceItem] = Field(default_factory=list)
    risk_level: Literal['LOW_RISK', 'MEDIUM_RISK', 'HIGH_RISK', 'FRAUD_SUSPECTED']
    fraud_probability: float = Field(default=0.0, ge=0.0, le=1.0)
    recommended_action: str = 'NO_ACTION'
    summary: str = ''
    historical_analysis: dict[str, Any] = Field(default_factory=dict)
    final_verdict: dict[str, Any] = Field(default_factory=dict)
