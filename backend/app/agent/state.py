from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class InvestigationState:
    transaction_id: str
    tool_calls: list[str] = field(default_factory=list)
    evidence: list[dict[str, Any]] = field(default_factory=list)
    metrics: dict[str, Any] = field(default_factory=dict)
    iterations: int = 0
    max_iterations: int = 6
    max_tool_calls: int = 10
    status: str = 'IN_PROGRESS'
    final_verdict: dict[str, Any] | None = None
