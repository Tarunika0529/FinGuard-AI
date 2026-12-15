from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field


OrgStatus = Literal['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'REVOKED', 'ACTIVE']


class OrganizationRecord(BaseModel):
    organization_id: str = Field(..., min_length=2, max_length=64)
    organization_name: str = Field(..., min_length=2, max_length=140)
    organization_type: str = Field(default='Private Limited Company', max_length=120)
    registration_number: str = Field(default='', max_length=120)
    official_email: str = Field(..., min_length=3, max_length=160)
    alternate_email: str = Field(default='', max_length=160)
    contact_person: str = Field(default='', max_length=120)
    phone: str = Field(..., min_length=5, max_length=40)
    address: str = Field(..., min_length=3, max_length=250)
    city: str = Field(default='', max_length=100)
    state: str = Field(default='', max_length=100)
    country: str = Field(default='', max_length=100)
    postal_code: str = Field(default='', max_length=40)
    requested_analysts: int = Field(default=1, ge=1)
    status: OrgStatus = 'PENDING'
    rejection_reason: str = Field(default='', max_length=1000)
    info_request_message: str = Field(default='', max_length=1000)
    info_requested_at: str | None = None
    approved_at: str | None = None
    approved_by: str | None = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class OrganizationPublicRegistration(BaseModel):
    organization_name: str = Field(..., min_length=2, max_length=140)
    official_email: str = Field(..., min_length=3, max_length=160)
    requested_analysts: int = Field(..., ge=1, le=500)
    phone: str = Field(..., min_length=5, max_length=40)
    alternate_email: str = Field(default='', max_length=160)
    organization_type: str = Field(..., min_length=2, max_length=120)
    registration_number: str = Field(..., min_length=2, max_length=120)
    contact_person: str = Field(default='', max_length=120)
    address: str = Field(..., min_length=3, max_length=250)
    city: str = Field(..., min_length=1, max_length=100)
    state: str = Field(..., min_length=1, max_length=100)
    country: str = Field(..., min_length=2, max_length=100)
    postal_code: str = Field(..., min_length=2, max_length=40)


class OrganizationCreate(BaseModel):
    organization_id: str | None = Field(default=None, max_length=64)
    organization_name: str = Field(..., min_length=2, max_length=140)
    organization_type: str = Field(default='Private Limited Company', max_length=120)
    registration_number: str = Field(default='', max_length=120)
    official_email: str = Field(..., min_length=3, max_length=160)
    alternate_email: str = Field(default='', max_length=160)
    contact_person: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=5, max_length=40)
    address: str = Field(..., min_length=3, max_length=250)
    city: str = Field(default='', max_length=100)
    state: str = Field(default='', max_length=100)
    country: str = Field(default='', max_length=100)
    postal_code: str = Field(default='', max_length=40)
    requested_analysts: int = Field(default=1, ge=1)
    status: OrgStatus = 'APPROVED'


class OrganizationUpdate(BaseModel):
    organization_name: str | None = Field(default=None, min_length=2, max_length=140)
    organization_type: str | None = Field(default=None, max_length=120)
    registration_number: str | None = Field(default=None, max_length=120)
    official_email: str | None = Field(default=None, min_length=3, max_length=160)
    alternate_email: str | None = Field(default=None, max_length=160)
    contact_person: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, min_length=5, max_length=40)
    address: str | None = Field(default=None, min_length=3, max_length=250)
    city: str | None = Field(default=None, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    country: str | None = Field(default=None, max_length=100)
    postal_code: str | None = Field(default=None, max_length=40)
    requested_analysts: int | None = Field(default=None, ge=1)
    status: OrgStatus | None = None
