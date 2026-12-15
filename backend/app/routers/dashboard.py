from __future__ import annotations

from collections import Counter
from typing import Any

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, get_scoped_organization_id
from app.db.store import DataStore

router = APIRouter()


@router.get('/summary')
def dashboard_summary(
    current_user: dict[str, Any] = Depends(get_current_user),
    org_id: str | None = Depends(get_scoped_organization_id),
) -> dict:
    transactions = DataStore.list_org_items('transactions', org_id)
    customers = DataStore.list_org_items('customers', org_id)
    investigations = DataStore.list_org_items('investigations', org_id)
    alerts = DataStore.list_org_items('alerts', org_id)

    high_risk_tx = [t for t in transactions if float(t.get('riskScore', 0)) >= 75 or t.get('fraudStatus') in ('High Risk', 'Suspicious')]
    flagged_tx = [t for t in transactions if t.get('status') in ('Flagged', 'FLAGGED', 'Pending', 'Review')]
    high_risk_customers = [c for c in customers if float(c.get('riskScore', 0)) >= 75]
    active_cases = [i for i in investigations if i.get('status') not in ('Resolved', 'Closed')]

    # Risk distribution percentages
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
    total_tx = len(transactions) or 1
    risk_distribution = [
        {'name': name, 'value': round((count / total_tx) * 100)}
        for name, count in buckets.items()
    ]

    country_counts = Counter(t.get('country', 'Unknown') for t in high_risk_tx or transactions)
    fraud_by_country = [{'country': k, 'fraud': v} for k, v in country_counts.most_common(6)]

    merchant_counts = Counter(t.get('merchantName', 'Unknown') for t in high_risk_tx or transactions)
    fraud_by_merchant = [{'merchant': k, 'value': v} for k, v in merchant_counts.most_common(6)]

    return {
        'status': 'ok',
        'organization_id': org_id,
        'organization_name': current_user.get('organization_name'),
        'summary': {
            'total_transactions': len(transactions),
            'high_risk_transactions': len(high_risk_tx),
            'flagged_transactions': len(flagged_tx),
            'high_risk_customers': len(high_risk_customers),
            'active_cases': len(active_cases),
            'total_alerts': len(alerts),
        },
        'risk_distribution': risk_distribution,
        'fraud_by_country': fraud_by_country,
        'fraud_by_merchant': fraud_by_merchant,
        'recent_alerts': alerts[:5],
        'recent_investigations': investigations[:5],
    }
