from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


class TransactionRecord(BaseModel):
    transaction_id: str = Field(..., description='Unique transaction identifier')
    account_id: str = Field(..., description='Originating account')
    amount: float = Field(..., ge=0)
    currency: str = Field(default='INR')
    merchant_id: str = Field(...)
    merchant_name: str = Field(default='Unknown Merchant')
    location: str = Field(default='Unknown')
    device_id: str = Field(default='')
    card_id: str = Field(default='')
    timestamp: datetime | str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    status: Literal['PENDING', 'COMPLETED', 'FLAGGED', 'REVIEW', 'DECLINED'] = 'PENDING'
    channel: str = 'POS'
    metadata: dict[str, Any] = Field(default_factory=dict)
