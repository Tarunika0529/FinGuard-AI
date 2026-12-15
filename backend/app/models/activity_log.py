from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field


class ActivityLogRecord(BaseModel):
    log_id: str = Field(...)
    user_id: str = Field(...)
    actor_name: str = ''
    actor_email: str = ''
    actor_role: str = ''
    organization_id: str | None = None
    action: str = Field(...)
    description: str = Field(...)
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class AccessRequestRecord(BaseModel):
    request_id: str = Field(...)
    user_id: str | None = None
    name: str = Field(...)
    email: str = Field(...)
    password_hash: str = Field(...)
    organization_id: str = Field(...)
    reason: str = ''
    status: Literal['PENDING', 'APPROVED', 'REJECTED'] = 'PENDING'
    requested_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    reviewed_at: str | None = None
    reviewed_by: str | None = None
