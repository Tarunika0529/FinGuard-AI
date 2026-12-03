from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class FraudFlag(BaseModel):
    flag_id: str = Field(...)
    transaction_id: str | None = None
    account_id: str | None = None
    entity_type: str = Field(default='transaction')
    entity_id: str = Field(...)
    reason: str = Field(...)
    severity: str = Field(default='MEDIUM')
    source: str = Field(default='rule_engine')
    created_at: datetime | str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    metadata: dict[str, Any] = Field(default_factory=dict)
