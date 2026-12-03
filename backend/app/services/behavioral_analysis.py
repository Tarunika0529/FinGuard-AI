from __future__ import annotations

from datetime import datetime, timedelta
from statistics import median
from typing import Any


class BehavioralAnalysisService:
    """Calculate behavioral features from historical transaction data."""

    @staticmethod
    def summarize(history: list[dict[str, Any]], current_amount: float | None = None) -> dict[str, Any]:
        if not history:
            return {
                'previous_transaction_count': 0,
                'average_transaction_amount': 0.0,
                'median_transaction_amount': 0.0,
                'max_previous_amount': 0.0,
                'transactions_last_24h': 0,
                'transactions_last_7d': 0,
                'distinct_merchants': 0,
                'distinct_locations': 0,
                'distinct_devices': 0,
                'amount_deviation_from_average': 0.0,
                'amount_deviation_from_median': 0.0,
            }

        amounts = [float(item.get('amount', 0) or 0) for item in history]
        now = datetime.utcnow()
        last_24h = 0
        last_7d = 0

        for item in history:
            ts = item.get('timestamp')
            if not ts:
                continue
            try:
                timestamp = datetime.fromisoformat(str(ts).replace('Z', '+00:00')).astimezone().replace(tzinfo=None)
            except ValueError:
                continue
            delta = now - timestamp
            if delta <= timedelta(hours=24):
                last_24h += 1
            if delta <= timedelta(days=7):
                last_7d += 1

        avg = sum(amounts) / len(amounts)
        med = median(amounts)
        max_amount = max(amounts)

        deviation = 0.0 if current_amount is None else ((float(current_amount) - avg) / avg) if avg else 0.0
        deviation_median = 0.0 if current_amount is None else ((float(current_amount) - med) / med) if med else 0.0

        return {
            'previous_transaction_count': len(history),
            'average_transaction_amount': round(avg, 2),
            'median_transaction_amount': round(med, 2),
            'max_previous_amount': round(max_amount, 2),
            'transactions_last_24h': last_24h,
            'transactions_last_7d': last_7d,
            'distinct_merchants': len({str(item.get('merchant_id') or item.get('merchant_name') or 'unknown') for item in history}),
            'distinct_locations': len({str(item.get('location') or 'unknown') for item in history}),
            'distinct_devices': len({str(item.get('device_id') or 'unknown') for item in history}),
            'amount_deviation_from_average': round(deviation, 4),
            'amount_deviation_from_median': round(deviation_median, 4),
        }
