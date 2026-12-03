from __future__ import annotations

from datetime import datetime
from typing import Any

from app.db.mongodb import MongoDBClient
from app.models.transaction import TransactionRecord


def get_transaction(transaction_id: str) -> dict[str, Any]:
    """Return the current transaction record from MongoDB by transaction_id."""
    try:
        tx = MongoDBClient.get_db()['transactions'].find_one({'transaction_id': transaction_id})
        if not tx:
            return {'status': 'error', 'message': f'Transaction {transaction_id} not found.'}
        tx['_id'] = str(tx['_id'])
        return {'status': 'success', 'data': tx}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to load transaction: {exc}'}


def get_account(account_id: str) -> dict[str, Any]:
    """Return account-level data from MongoDB including status, card, and device history."""
    try:
        account = MongoDBClient.get_db()['accounts'].find_one({'account_id': account_id})
        if not account:
            return {'status': 'error', 'message': f'Account {account_id} not found.'}
        account['_id'] = str(account['_id'])
        return {'status': 'success', 'data': account}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to load account: {exc}'}


def get_transactions_for_account(account_id: str, limit: int = 50) -> dict[str, Any]:
    """Return recent account transaction history from MongoDB for behavioral analysis."""
    try:
        cursor = MongoDBClient.get_db()['transactions'].find({'account_id': account_id}).sort('timestamp', -1).limit(limit)
        transactions = []
        for doc in cursor:
            doc['_id'] = str(doc['_id'])
            transactions.append(doc)
        return {'status': 'success', 'data': {'transactions': transactions}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to load account history: {exc}'}


def save_transaction(transaction: dict[str, Any]) -> dict[str, Any]:
    """Insert or replace a transaction record, validating it against the transaction schema."""
    try:
        validated = TransactionRecord(**transaction)
        collection = MongoDBClient.get_db()['transactions']
        collection.update_one({'transaction_id': validated.transaction_id}, {'$set': validated.model_dump(mode='json')}, upsert=True)
        return {'status': 'success', 'data': {'transaction_id': validated.transaction_id}}
    except Exception as exc:  # pragma: no cover
        return {'status': 'error', 'message': f'Failed to save transaction: {exc}'}
