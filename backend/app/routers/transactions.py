from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.dependencies import get_current_user, get_scoped_organization_id
from app.db.store import DataStore

router = APIRouter()


@router.get('')
def list_transactions(
    search: str = Query(default=''),
    country: str = Query(default='All'),
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    items = DataStore.list_org_items('transactions', org_id)
    q = search.strip().lower()
    filtered = []
    for tx in items:
        if country != 'All' and tx.get('country') != country:
            continue
        if q:
            haystack = f"{tx.get('id', '')} {tx.get('transaction_id', '')} {tx.get('customerName', '')} {tx.get('merchantName', '')}".lower()
            if q not in haystack:
                continue
        filtered.append(tx)
    return {'status': 'success', 'organization_id': org_id, 'transactions': filtered}


@router.get('/account/{account_id}')
def get_account_route(
    account_id: str,
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    account = DataStore.get_org_item('accounts', 'account_id', account_id, organization_id=org_id)
    if not account:
        raise HTTPException(status_code=404, detail=f'Account {account_id} not found for your organization.')
    return {'status': 'success', 'data': account}


@router.get('/account/{account_id}/history')
def get_account_history_route(
    account_id: str,
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    account = DataStore.get_org_item('accounts', 'account_id', account_id, organization_id=org_id)
    if not account:
        raise HTTPException(status_code=404, detail=f'Account {account_id} not found for your organization.')
    txs = [
        tx for tx in DataStore.list_org_items('transactions', org_id)
        if tx.get('account_id') == account_id or tx.get('accountId') == account_id
    ]
    return {'status': 'success', 'data': {'transactions': txs}}


@router.get('/{transaction_id}')
def get_transaction_route(
    transaction_id: str,
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    tx = DataStore.get_org_item('transactions', 'transaction_id', transaction_id, organization_id=org_id)
    if not tx:
        raise HTTPException(status_code=404, detail=f'Transaction {transaction_id} not found for your organization.')
    return {'status': 'success', 'data': tx}
