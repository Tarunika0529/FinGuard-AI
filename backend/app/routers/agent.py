from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.agent.agent import FinGuardAgent
from app.agent.prompts import SYSTEM_PROMPT
from app.agent.schemas import InvestigationRequest, InvestigationResponse

router = APIRouter()
agent = FinGuardAgent()


@router.get('/health')
def agent_health() -> dict:
    return {'status': 'ok', 'agent': 'FinGuardAgent', 'system_prompt_present': bool(SYSTEM_PROMPT)}


@router.post('/investigate', response_model=InvestigationResponse)
def investigate_transaction(payload: InvestigationRequest) -> InvestigationResponse:
    result = agent.investigate(payload.transaction_id)
    if result.get('status') == 'error':
        raise HTTPException(status_code=404, detail=result.get('message', 'Transaction not found'))

    return InvestigationResponse(
        transaction_id=result['transaction_id'],
        risk_level=result['risk_level'],
        fraud_probability=result['fraud_probability'],
        summary=result['summary'],
        evidence=result['evidence'],
        historical_analysis=result['historical_analysis'],
        recommended_action=result['recommended_action'],
        investigation_trace=result['investigation_trace'],
        investigation_id=result.get('investigation_id'),
    )
