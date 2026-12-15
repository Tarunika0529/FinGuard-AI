from __future__ import annotations

import uuid
from collections import Counter
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.dependencies import get_current_user, get_scoped_organization_id
from app.db.store import DataStore
from app.services.audit_service import log_activity

router = APIRouter(dependencies=[Depends(get_current_user)])


class DatasetUploadPayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    record_count: int = Field(default=0, ge=0)


@router.get('/customers')
def list_customers(
    search: str = Query(default=''),
    status: str = Query(default='All'),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    items = DataStore.list_org_items('customers', org_id)
    q = search.strip().lower()
    filtered = []
    for customer in items:
        if status != 'All' and customer.get('status') != status:
            continue
        if q:
            haystack = f"{customer.get('id', '')} {customer.get('name', '')} {customer.get('country', '')}".lower()
            if q not in haystack:
                continue
        filtered.append(customer)
    return {'status': 'success', 'organization_id': org_id, 'customers': filtered}


@router.get('/customers/{customer_id}')
def get_customer_detail(
    customer_id: str,
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    customer = DataStore.get_org_item('customers', 'customer_id', customer_id, organization_id=org_id)
    if not customer:
        raise HTTPException(status_code=404, detail='Customer not found for your organization.')
    transactions = [
        tx for tx in DataStore.list_org_items('transactions', org_id)
        if tx.get('customerId') == customer_id
    ]
    accounts = [
        acc for acc in DataStore.list_org_items('accounts', org_id)
        if acc.get('customer_id') == customer_id
    ]
    return {
        'status': 'success',
        'customer': customer,
        'transactions': transactions,
        'accounts': accounts,
    }


@router.get('/investigations')
def list_investigations(org_id: str | None = Depends(get_scoped_organization_id)) -> dict:
    items = DataStore.list_org_items('investigations', org_id)
    return {'status': 'success', 'organization_id': org_id, 'investigations': items}


@router.get('/investigations/{transaction_id}')
def get_investigation_by_transaction(
    transaction_id: str,
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    tx = DataStore.get_org_item('transactions', 'transaction_id', transaction_id, organization_id=org_id)
    if not tx:
        raise HTTPException(status_code=404, detail='Investigation subject transaction not found for your organization.')
    investigations = [
        inv for inv in DataStore.list_org_items('investigations', org_id)
        if inv.get('transactionId') == transaction_id or inv.get('transaction_id') == transaction_id
    ]
    nodes = DataStore.list_org_items('graph_nodes', org_id)
    return {
        'status': 'success',
        'transaction': tx,
        'investigation': investigations[0] if investigations else None,
        'connected_entities': nodes,
    }


@router.get('/alerts')
def list_alerts(org_id: str | None = Depends(get_scoped_organization_id)) -> dict:
    items = DataStore.list_org_items('alerts', org_id)
    return {'status': 'success', 'organization_id': org_id, 'alerts': items}


@router.get('/reports')
def list_reports(org_id: str | None = Depends(get_scoped_organization_id)) -> dict:
    items = DataStore.list_org_items('reports', org_id)
    return {'status': 'success', 'organization_id': org_id, 'reports': items}


@router.get('/graph')
def get_graph_entities(
    entity_type: str = Query(default='All'),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    nodes = DataStore.list_org_items('graph_nodes', org_id)
    edges = DataStore.list_org_items('graph_edges', org_id)
    if entity_type != 'All':
        nodes = [n for n in nodes if n.get('type') == entity_type]
    return {'status': 'success', 'organization_id': org_id, 'nodes': nodes, 'edges': edges}


@router.get('/analytics')
def get_org_analytics(org_id: str | None = Depends(get_scoped_organization_id)) -> dict:
    transactions = DataStore.list_org_items('transactions', org_id)
    high_risk = [t for t in transactions if float(t.get('riskScore', 0)) >= 75]

    country_counts = Counter(t.get('country', 'Unknown') for t in high_risk or transactions)
    merchant_counts = Counter(t.get('merchantName', 'Unknown') for t in high_risk or transactions)
    buckets = {'Low': 0, 'Medium': 0, 'High': 0, 'Critical': 0}
    for tx in transactions:
        score = float(tx.get('riskScore', 0))
        if score >= 90:
            buckets['Critical'] += 1
        elif score >= 75:
            buckets['High'] += 1
        elif score >= 50:
            buckets['Medium'] += 1
        else:
            buckets['Low'] += 1
    total = len(transactions) or 1
    return {
        'status': 'success',
        'organization_id': org_id,
        'risk_distribution': [{'name': k, 'value': round((v / total) * 100)} for k, v in buckets.items()],
        'fraud_by_country': [{'country': k, 'fraud': v} for k, v in country_counts.most_common(8)],
        'fraud_by_merchant': [{'merchant': k, 'value': v} for k, v in merchant_counts.most_common(8)],
        'transaction_count': len(transactions),
        'high_risk_count': len(high_risk),
    }


@router.get('/datasets')
def list_datasets(org_id: str | None = Depends(get_scoped_organization_id)) -> dict:
    items = DataStore.list_org_items('datasets', org_id)
    return {'status': 'success', 'organization_id': org_id, 'datasets': items}


@router.post('/datasets')
def upload_dataset(
    payload: DatasetUploadPayload,
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    target_org = org_id or 'GLOBAL'
    doc = {
        'dataset_id': f'DS-{uuid.uuid4().hex[:8].upper()}',
        'organization_id': target_org,
        'name': payload.name.strip(),
        'record_count': payload.record_count,
        'uploaded_by': current_user['email'],
        'uploaded_at': datetime.now(timezone.utc).isoformat(),
    }
    DataStore.upsert_org_item('datasets', 'dataset_id', doc)
    log_activity(
        user_id=current_user['user_id'],
        actor_name=current_user['name'],
        actor_email=current_user['email'],
        actor_role=current_user['role'],
        organization_id=target_org,
        action='DATASET_UPLOADED',
        description=f"Registered dataset {doc['name']} ({doc['record_count']} records) for {target_org}",
    )
    return {'status': 'success', 'dataset': doc}
