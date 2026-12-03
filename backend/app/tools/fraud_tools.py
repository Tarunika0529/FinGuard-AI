from __future__ import annotations

import os
from typing import Any

from app.db.mongodb import MongoDBClient
from app.services.ml_service import MLFraudService
from app.services.rule_engine import RuleEngine


def score_transaction(transaction_id: str, transaction: dict[str, Any] | None = None) -> dict[str, Any]:
    """Return the XGBoost fraud probability for the transaction using the trained model."""
    try:
        tx = transaction or MongoDBClient.get_db()['transactions'].find_one({'transaction_id': transaction_id})
        if not tx:
            return {'status': 'error', 'message': 'Transaction not found for model scoring.'}

        features = {
            'Time': 0.0,
            'V1': 0.0,
            'V2': 0.0,
            'V3': 0.0,
            'V4': 0.0,
            'V5': 0.0,
            'V6': 0.0,
            'V7': 0.0,
            'V8': 0.0,
            'V9': 0.0,
            'V10': 0.0,
            'V11': 0.0,
            'V12': 0.0,
            'V13': 0.0,
            'V14': 0.0,
            'V15': 0.0,
            'V16': 0.0,
            'V17': 0.0,
            'V18': 0.0,
            'V19': 0.0,
            'V20': 0.0,
            'V21': 0.0,
            'V22': 0.0,
            'V23': 0.0,
            'V24': 0.0,
            'V25': 0.0,
            'V26': 0.0,
            'V27': 0.0,
            'V28': 0.0,
            'Amount': float(tx.get('amount', 0) or 0),
        }
        probability = MLFraudService.score(features)
        return {'status': 'success', 'data': {'fraud_probability': round(probability, 6), 'model': 'XGBoost'}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'ML scoring failed: {exc}'}


def run_rule_engine(transaction_id: str, transaction: dict[str, Any] | None = None, history: list[dict[str, Any]] | None = None, graph: dict[str, Any] | None = None) -> dict[str, Any]:
    """Run deterministic fraud rules against the current transaction and related historical data."""
    try:
        tx = transaction or MongoDBClient.get_db()['transactions'].find_one({'transaction_id': transaction_id})
        if not tx:
            return {'status': 'error', 'message': 'Transaction not found for rule evaluation.'}
        result = RuleEngine.evaluate(tx, history or [], graph or {})
        return {'status': 'success', 'data': result}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Rule engine failed: {exc}'}


def check_blocklist(entity_id: str, entity_type: str = 'account') -> dict[str, Any]:
    """Check whether a card, device, merchant, account or customer is listed in the blocklist collection."""
    try:
        doc = MongoDBClient.get_db()['blocklist'].find_one({'entity_id': entity_id, 'entity_type': entity_type})
        if not doc:
            return {'status': 'success', 'data': {'blocked': False, 'entity_id': entity_id, 'entity_type': entity_type}}
        doc['_id'] = str(doc['_id'])
        return {'status': 'success', 'data': {'blocked': True, 'record': doc}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Blocklist lookup failed: {exc}'}


def get_related_fraud_cases(account_id: str, transaction_id: str | None = None) -> dict[str, Any]:
    """Return known fraud cases connected to the account or subject transaction from MongoDB."""
    try:
        query = {'account_id': account_id}
        if transaction_id:
            query['transaction_id'] = transaction_id
        docs = list(MongoDBClient.get_db()['fraud_flags'].find(query).limit(20))
        cleaned = []
        for doc in docs:
            doc['_id'] = str(doc['_id'])
            cleaned.append(doc)
        return {'status': 'success', 'data': {'cases': cleaned}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to load related fraud cases: {exc}'}
