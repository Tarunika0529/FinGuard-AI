from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.get('/summary')
def dashboard_summary() -> dict:
    return {
        'status': 'ok',
        'summary': {
            'total_transactions': 0,
            'high_risk_transactions': 0,
            'flagged_transactions': 0,
            'active_cases': 0,
        },
    }
