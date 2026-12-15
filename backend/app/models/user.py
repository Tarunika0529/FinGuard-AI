from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field


UserRole = Literal['ADMIN', 'ANALYST']
UserStatus = Literal['ACTIVE', 'INACTIVE', 'PENDING', 'REVOKED']
AccessStatus = Literal['GRANTED', 'PENDING', 'REVOKED']


class UserRecord(BaseModel):
    user_id: str = Field(..., min_length=2, max_length=64)
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=3, max_length=160)
    password_hash: str = Field(...)
    role: UserRole = 'ANALYST'
    organization_id: str | None = None
    status: UserStatus = 'ACTIVE'
    access_status: AccessStatus = 'GRANTED'
    last_login: str | None = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class AnalystCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=3, max_length=160)
    password: str = Field(..., min_length=6, max_length=128)
    organization_id: str = Field(..., min_length=2, max_length=64)
    status: UserStatus = 'ACTIVE'


class AnalystUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    email: str | None = Field(default=None, min_length=3, max_length=160)
    organization_id: str | None = Field(default=None, min_length=2, max_length=64)
    status: UserStatus | None = None


class AnalystPasswordReset(BaseModel):
    new_password: str = Field(..., min_length=6, max_length=128)


class AccessActionRequest(BaseModel):
    organization_id: str | None = None
    reason: str | None = None
