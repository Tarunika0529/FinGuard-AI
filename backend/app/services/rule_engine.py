from __future__ import annotations

from typing import Any


class RuleEngine:
    """Deterministic fraud rules that operate on real transaction and historical data."""

    @staticmethod
    def evaluate(transaction: dict[str, Any], history: list[dict[str, Any]], graph: dict[str, Any] | None = None) -> dict[str, Any]:
        score = 0
        triggered_rules: list[str] = []
        evidence: list[str] = []

        amount = float(transaction.get('amount', 0) or 0)
        historical = history or []
        amounts = [float(item.get('amount', 0) or 0) for item in historical]

        if historical and amounts:
            avg = sum(amounts) / len(amounts)
            if amount > avg * 3:
                score += 30
                triggered_rules.append('HIGH_AMOUNT_ANOMALY')
                evidence.append('Transaction amount exceeds historical account average by more than 3x.')

        if transaction.get('location') and historical:
            previous_locations = {str(item.get('location') or 'unknown') for item in historical}
            if transaction.get('location') not in previous_locations and previous_locations:
                score += 20
                triggered_rules.append('UNUSUAL_LOCATION')
                evidence.append('Transaction originates from a location not seen in recent account history.')

        if transaction.get('device_id') and historical:
            previous_devices = {str(item.get('device_id') or 'unknown') for item in historical}
            if transaction.get('device_id') not in previous_devices and previous_devices:
                score += 15
                triggered_rules.append('NEW_DEVICE')
                evidence.append('Transaction uses a device not previously associated with the account.')

        if graph and graph.get('shared_device_count', 0) > 1:
            score += 30
            triggered_rules.append('SHARED_DEVICE')
            evidence.append('The device is associated with multiple accounts, suggesting possible account sharing.')

        if graph and graph.get('shared_card_count', 0) > 1:
            score += 25
            triggered_rules.append('SHARED_CARD')
            evidence.append('The payment card appears to be used across multiple accounts.')

        if graph and graph.get('suspicious_related_account_count', 0) > 0:
            score += 20
            triggered_rules.append('SUSPICIOUS_ACCOUNT_RELATIONSHIP')
            evidence.append('The account has suspicious graph relationships to other accounts or flagged entities.')

        if transaction.get('merchant_id') and historical:
            previous_merchants = {str(item.get('merchant_id') or item.get('merchant_name') or 'unknown') for item in historical}
            if transaction.get('merchant_id') not in previous_merchants and previous_merchants:
                score += 15
                triggered_rules.append('NEW_MERCHANT')
                evidence.append('Transaction is at a merchant not previously used by the account.')

        if not historical and amount > 10000:
            score += 20
            triggered_rules.append('NO_HISTORY_HIGH_AMOUNT')
            evidence.append('No prior history exists for this account, and the amount is unusually high.')

        severity = 'LOW'
        if score >= 75:
            severity = 'HIGH'
        elif score >= 40:
            severity = 'MEDIUM'

        return {
            'rule_score': min(score, 100),
            'severity': severity,
            'triggered_rules': triggered_rules,
            'evidence': evidence,
        }
