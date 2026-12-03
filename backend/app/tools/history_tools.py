from __future__ import annotations

from typing import Any

from app.db.mongodb import MongoDBClient
from app.services.behavioral_analysis import BehavioralAnalysisService


def get_transaction_history(account_id: str, limit: int = 50) -> dict[str, Any]:
    """Return account transaction history and behavioral statistics for fraud analysis."""
    try:
        docs = list(MongoDBClient.get_db()['transactions'].find({'account_id': account_id}).sort('timestamp', -1).limit(limit))
        history = []
        for doc in docs:
            doc['_id'] = str(doc['_id'])
            history.append(doc)

        current = history[0] if history else {}
        current_amount = float(current.get('amount', 0) or 0) if current else None
        summary = BehavioralAnalysisService.summarize(history, current_amount)
        return {'status': 'success', 'data': {'history': history, 'behavioral_summary': summary}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to read history: {exc}'}
