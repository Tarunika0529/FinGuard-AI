from __future__ import annotations

import os
import uuid
from datetime import datetime, timezone
from typing import Any

from app.agent.prompts import SYSTEM_PROMPT
from app.agent.state import InvestigationState
from app.tools.fraud_tools import check_blocklist, get_related_fraud_cases, run_rule_engine, score_transaction
from app.tools.graph_tools import analyze_graph_relationships
from app.tools.history_tools import get_transaction_history
from app.tools.review_tools import flag_for_review, save_investigation
from app.tools.transaction_tools import get_transaction


class FinGuardAgent:
    """Adaptive agent for transaction investigation with tool-based evidence gathering."""

    def __init__(self, max_iterations: int = 6, max_tool_calls: int = 10):
        self.max_iterations = max_iterations
        self.max_tool_calls = max_tool_calls

    def _classify_risk(self, probability: float, rule_score: float) -> str:
        score = probability * 100 + rule_score
        if score >= 140:
            return 'FRAUD_SUSPECTED'
        if score >= 90:
            return 'HIGH_RISK'
        if score >= 55:
            return 'MEDIUM_RISK'
        return 'LOW_RISK'

    def _prepare_tool_loop(self, transaction_id: str) -> InvestigationState:
        return InvestigationState(transaction_id=transaction_id, max_iterations=self.max_iterations, max_tool_calls=self.max_tool_calls)

    def _get_gemini_response(self, state: InvestigationState, transaction: dict[str, Any], history: list[dict[str, Any]], graph: dict[str, Any], rule_data: dict[str, Any], ml_data: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            if rule_data.get('rule_score', 0) >= 40 or ml_data.get('fraud_probability', 0) >= 0.5:
                return 'finalize', {'decision': 'sufficient evidence for review'}
            return 'finalize', {'decision': 'sufficient evidence to close as low risk'}

        try:
            from google import genai
            client = genai.Client(api_key=api_key)
            prompt = (
                f"Transaction: {transaction}\n"
                f"History: {history[:5]}\n"
                f"Graph: {graph}\n"
                f"Rules: {rule_data}\n"
                f"Model: {ml_data}\n"
                "Decide whether more tools are required or if final assessment can be produced. "
                "Use only the tool results above."
            )
            response = client.models.generate_content(model='gemini-2.5-flash', contents=prompt)
            text = getattr(response, 'text', '') or str(response)
            return 'finalize', {'gemini_text': text}
        except Exception:
            if rule_data.get('rule_score', 0) >= 40 or ml_data.get('fraud_probability', 0) >= 0.5:
                return 'finalize', {'decision': 'sufficient evidence for review'}
            return 'finalize', {'decision': 'sufficient evidence to close as low risk'}

    def investigate(self, transaction_id: str) -> dict[str, Any]:
        state = self._prepare_tool_loop(transaction_id)
        tx_result = get_transaction(transaction_id)
        if tx_result['status'] != 'success':
            return {'status': 'error', 'message': tx_result.get('message', 'Transaction not found')}

        transaction = tx_result['data']
        account_id = transaction.get('account_id')
        investigation_id = str(uuid.uuid4())
        tool_trace: list[str] = ['get_transaction: retrieved transaction details']
        evidence: list[dict[str, Any]] = []

        history_result = get_transaction_history(account_id, limit=25) if account_id else {'status': 'error', 'message': 'Missing account_id'}
        if history_result['status'] == 'success':
            history = history_result['data'].get('history', [])
            behavioral = history_result['data'].get('behavioral_summary', {})
            tool_trace.append('get_transaction_history: analyzed account behavior and historical pattern')
            evidence.append({'source': 'MongoDB', 'type': 'HISTORY', 'description': 'Historical transactions analyzed', 'value': behavioral})
        else:
            history = []
            behavioral = {}

        graph_result = analyze_graph_relationships(account_id) if account_id else {'status': 'error', 'message': 'Missing account_id'}
        if graph_result['status'] == 'success':
            graph_data = graph_result['data']
            tool_trace.append('analyze_graph_relationships: examined network signals and shared entities')
            evidence.append({'source': 'Neo4j', 'type': 'GRAPH', 'description': 'Graph relationships evaluated', 'value': graph_data})
        else:
            graph_data = {}

        rule_result = run_rule_engine(transaction_id, transaction, history, graph_data)
        if rule_result['status'] == 'success':
            rule_data = rule_result['data']
            tool_trace.append('run_rule_engine: applied deterministic fraud rules')
            evidence.append({'source': 'RuleEngine', 'type': 'RULE', 'description': 'Deterministic fraud rule outcomes', 'value': rule_data})
        else:
            rule_data = {'rule_score': 0, 'severity': 'LOW', 'triggered_rules': [], 'evidence': []}

        ml_result = score_transaction(transaction_id, transaction)
        if ml_result['status'] == 'success':
            ml_data = ml_result['data']
            fraud_probability = float(ml_data.get('fraud_probability', 0.0))
            tool_trace.append('score_transaction: computed XGBoost fraud probability')
            evidence.append({'source': 'XGBoost', 'type': 'ML_SCORE', 'description': 'Model-derived fraud probability', 'value': ml_data})
        else:
            fraud_probability = 0.0
            ml_data = {'fraud_probability': 0.0, 'model': 'XGBoost'}

        blocklist_result = check_blocklist(account_id, 'account') if account_id else {'status': 'success', 'data': {'blocked': False}}
        if blocklist_result['status'] == 'success':
            tool_trace.append('check_blocklist: checked blocklist entries for risk entities')
            evidence.append({'source': 'Blocklist', 'type': 'BLOCKLIST', 'description': 'Account blocklist status', 'value': blocklist_result['data']})

        related_cases = get_related_fraud_cases(account_id, transaction_id) if account_id else {'status': 'success', 'data': {'cases': []}}
        if related_cases['status'] == 'success':
            tool_trace.append('get_related_fraud_cases: reviewed prior fraud flags for linked entities')
            evidence.append({'source': 'MongoDB', 'type': 'FRAUD_HISTORY', 'description': 'Prior fraud cases checked', 'value': related_cases['data']})

        state.evidence = evidence
        state.tool_calls = tool_trace
        _, gemini_note = self._get_gemini_response(state, transaction, history, graph_data, rule_data, ml_data)
        risk_level = self._classify_risk(fraud_probability, rule_data.get('rule_score', 0))
        summary = 'Transaction shows multiple high-risk indicators.' if risk_level in {'HIGH_RISK', 'FRAUD_SUSPECTED'} else 'Transaction appears comparatively low risk based on available evidence.'
        recommended_action = 'FLAG_FOR_REVIEW' if risk_level in {'HIGH_RISK', 'FRAUD_SUSPECTED'} else 'NO_ACTION'

        result = {
            'transaction_id': transaction_id,
            'investigation_id': investigation_id,
            'risk_level': risk_level,
            'fraud_probability': fraud_probability,
            'summary': summary,
            'evidence': evidence,
            'historical_analysis': {
                'previous_transaction_count': behavioral.get('previous_transaction_count', 0),
                'historical_average_amount': behavioral.get('average_transaction_amount', 0),
                'current_amount': transaction.get('amount', 0),
            },
            'recommended_action': recommended_action,
            'investigation_trace': tool_trace + [f'gemini_orchestration: {gemini_note.get("decision", "finalized") }'],
        }

        if recommended_action == 'FLAG_FOR_REVIEW':
            flag_for_review(transaction_id, 'Evidence indicates suspicious fraud behavior', risk_level, evidence, investigation_id)

        save_investigation({
            'investigation_id': investigation_id,
            'transaction_id': transaction_id,
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'tools_used': tool_trace,
            'evidence': evidence,
            'risk_level': risk_level,
            'fraud_probability': fraud_probability,
            'recommended_action': recommended_action,
            'summary': summary,
            'historical_analysis': result['historical_analysis'],
        })

        return result
