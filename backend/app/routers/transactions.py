from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.tools.transaction_tools import get_transaction, get_account, get_transactions_for_account

router = APIRouter()


@router.get('/{transaction_id}')
def get_transaction_route(transaction_id: str) -> dict:
    result = get_transaction(transaction_id)
    if result['status'] == 'error':
        raise HTTPException(status_code=404, detail=result['message'])
    return result


@router.get('/account/{account_id}')
def get_account_route(account_id: str) -> dict:
    result = get_account(account_id)
    if result['status'] == 'error':
        raise HTTPException(status_code=404, detail=result['message'])
    return result


@router.get('/account/{account_id}/history')
def get_account_history_route(account_id: str) -> dict:
    result = get_transactions_for_account(account_id)
    if result['status'] == 'error':
        raise HTTPException(status_code=500, detail=result['message'])
    return result
