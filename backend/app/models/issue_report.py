from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field

IssueProblem = Literal[
    'Unable to Login',
    'AI Assistant Not Responding',
    'Fraud Detection Issue',
    'Unable to Generate Reports',
    'Dashboard or Page Not Loading',
    'Transaction Analysis Issue',
    'Graph Explorer Issue',
    'Other',
]

IssueStatus = Literal['NEW', 'IN_PROGRESS', 'RESOLVED']


class IssueReportCreate(BaseModel):
    problem: IssueProblem
    description: str = Field(default='', max_length=2000)


class IssueReportAdminUpdate(BaseModel):
    status: IssueStatus | None = None
    admin_response: str | None = Field(default=None, max_length=2000)
    is_read: bool | None = None


class IssueReportRecord(BaseModel):
    report_id: str
    analyst_id: str
    analyst_name: str
    analyst_email: str
    organization_id: str
    organization_name: str
    problem: IssueProblem
    description: str = ''
    status: IssueStatus = 'NEW'
    admin_response: str = ''
    responded_by: str | None = None
    responded_at: str | None = None
    is_read: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
