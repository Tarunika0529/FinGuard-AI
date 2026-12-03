from __future__ import annotations

from datetime import datetime
from typing import Any

from app.db.mongodb import MongoDBClient


def flag_for_review(transaction_id: str, reason: str, risk_level: str, evidence: list[dict[str, Any]], investigation_id: str | None = None) -> dict[str, Any]:
    """Persist a review flag with the reason, risk level, evidence and timestamp."""
    try:
        payload = {
            'transaction_id': transaction_id,
            'reason': reason,
            'risk_level': risk_level,
            'evidence': evidence,
            'timestamp': datetime.utcnow().isoformat(),
            'investigation_id': investigation_id,
            'status': 'PENDING_REVIEW',
        }
        result = MongoDBClient.get_db()['fraud_flags'].insert_one(payload)
        return {'status': 'success', 'data': {'flag_id': str(result.inserted_id), 'transaction_id': transaction_id, 'reason': reason}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to flag for review: {exc}'}


def save_investigation(investigation: dict[str, Any]) -> dict[str, Any]:
    """Persist the final investigation result and audit metadata in MongoDB."""
    try:
        result = MongoDBClient.get_db()['investigations'].insert_one(investigation)
        return {'status': 'success', 'data': {'investigation_id': str(result.inserted_id)}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to save investigation: {exc}'}
