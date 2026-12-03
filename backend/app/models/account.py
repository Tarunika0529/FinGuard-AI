from __future__ import annotations

from pydantic import BaseModel, Field


class AccountRecord(BaseModel):
    account_id: str = Field(...)
    customer_id: str = Field(...)
    account_type: str = Field(default='checking')
    status: str = Field(default='ACTIVE')
    balance: float = Field(default=0.0)
    currency: str = Field(default='INR')
    device_ids: list[str] = Field(default_factory=list)
    card_ids: list[str] = Field(default_factory=list)
    risk_score: float = Field(default=0.0)
    merchant_history: list[str] = Field(default_factory=list)
