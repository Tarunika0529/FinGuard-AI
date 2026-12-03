from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from app.db.mongodb import MongoDBClient


def build_seed_documents() -> dict[str, Any]:
    now = datetime.utcnow()

    accounts = [
        {
            'account_id': 'A100',
            'customer_name': 'Aarav Nair',
            'email': 'aarav.nair@example.com',
            'phone': '+91-9876543210',
            'device_id': 'D55',
            'card_id': 'C1001',
            'status': 'ACTIVE',
            'risk_score': 0.84,
            'created_at': (now - timedelta(days=900)).isoformat(),
        },
        {
            'account_id': 'A200',
            'customer_name': 'Meera Kapoor',
            'email': 'meera.kapoor@example.com',
            'phone': '+91-9988776655',
            'device_id': 'D55',
            'card_id': 'C2002',
            'status': 'ACTIVE',
            'risk_score': 0.31,
            'created_at': (now - timedelta(days=760)).isoformat(),
        },
        {
            'account_id': 'A300',
            'customer_name': 'Rohan Shah',
            'email': 'rohan.shah@example.com',
            'phone': '+91-9123456789',
            'device_id': 'D77',
            'card_id': 'C3003',
            'status': 'ACTIVE',
            'risk_score': 0.67,
            'created_at': (now - timedelta(days=630)).isoformat(),
        },
        {
            'account_id': 'A400',
            'customer_name': 'Neha Singh',
            'email': 'neha.singh@example.com',
            'phone': '+91-9797979797',
            'device_id': 'D88',
            'card_id': 'C4004',
            'status': 'ACTIVE',
            'risk_score': 0.52,
            'created_at': (now - timedelta(days=540)).isoformat(),
        },
        {
            'account_id': 'A500',
            'customer_name': 'Vikram Iyer',
            'email': 'vikram.iyer@example.com',
            'phone': '+91-9654321001',
            'device_id': 'D99',
            'card_id': 'C5005',
            'status': 'ACTIVE',
            'risk_score': 0.21,
            'created_at': (now - timedelta(days=430)).isoformat(),
        },
    ]

    transactions = [
        {
            'transaction_id': 'TX1001',
            'account_id': 'A100',
            'card_id': 'C1001',
            'device_id': 'D55',
            'merchant_id': 'M2001',
            'merchant_name': 'Airtel Recharge',
            'amount': 85000.0,
            'currency': 'INR',
            'location': 'Hyderabad',
            'timestamp': (now - timedelta(hours=1)).isoformat(),
            'status': 'FLAGGED',
            'channel': 'APP',
            'metadata': {'risk_reason': 'large_amount_anomaly'},
        },
        {
            'transaction_id': 'TX1002',
            'account_id': 'A100',
            'card_id': 'C1001',
            'device_id': 'D55',
            'merchant_id': 'M2002',
            'merchant_name': 'Metro Grocery',
            'amount': 2000.0,
            'currency': 'INR',
            'location': 'Hyderabad',
            'timestamp': (now - timedelta(days=11)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'baseline'},
        },
        {
            'transaction_id': 'TX1003',
            'account_id': 'A100',
            'card_id': 'C1001',
            'device_id': 'D55',
            'merchant_id': 'M2003',
            'merchant_name': 'City Pharmacy',
            'amount': 3500.0,
            'currency': 'INR',
            'location': 'Hyderabad',
            'timestamp': (now - timedelta(days=8)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'baseline'},
        },
        {
            'transaction_id': 'TX1004',
            'account_id': 'A100',
            'card_id': 'C1001',
            'device_id': 'D55',
            'merchant_id': 'M2004',
            'merchant_name': 'Bookstore',
            'amount': 4200.0,
            'currency': 'INR',
            'location': 'Hyderabad',
            'timestamp': (now - timedelta(days=5)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'baseline'},
        },
        {
            'transaction_id': 'TX1005',
            'account_id': 'A100',
            'card_id': 'C1001',
            'device_id': 'D55',
            'merchant_id': 'M2005',
            'merchant_name': 'Online Travel',
            'amount': 2800.0,
            'currency': 'INR',
            'location': 'Hyderabad',
            'timestamp': (now - timedelta(days=2)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'WEB',
            'metadata': {'risk_reason': 'baseline'},
        },
        {
            'transaction_id': 'TX2001',
            'account_id': 'A200',
            'card_id': 'C2002',
            'device_id': 'D55',
            'merchant_id': 'M3001',
            'merchant_name': 'Vijay Sales',
            'amount': 32000.0,
            'currency': 'INR',
            'location': 'Bengaluru',
            'timestamp': (now - timedelta(days=1)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'shared_device'},
        },
        {
            'transaction_id': 'TX2002',
            'account_id': 'A200',
            'card_id': 'C2002',
            'device_id': 'D55',
            'merchant_id': 'M3002',
            'merchant_name': 'Hotel Booking',
            'amount': 18000.0,
            'currency': 'INR',
            'location': 'Bengaluru',
            'timestamp': (now - timedelta(days=4)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'WEB',
            'metadata': {'risk_reason': 'shared_device'},
        },
        {
            'transaction_id': 'TX3001',
            'account_id': 'A300',
            'card_id': 'C3003',
            'device_id': 'D77',
            'merchant_id': 'M4001',
            'merchant_name': 'Premium Electronics',
            'amount': 41250.0,
            'currency': 'INR',
            'location': 'Mumbai',
            'timestamp': (now - timedelta(days=30)).isoformat(),
            'status': 'FLAGGED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'previously_flagged'},
        },
        {
            'transaction_id': 'TX3002',
            'account_id': 'A300',
            'card_id': 'C3003',
            'device_id': 'D77',
            'merchant_id': 'M4001',
            'merchant_name': 'Premium Electronics',
            'amount': 17500.0,
            'currency': 'INR',
            'location': 'Mumbai',
            'timestamp': (now - timedelta(days=19)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'same_merchant'},
        },
        {
            'transaction_id': 'TX4001',
            'account_id': 'A400',
            'card_id': 'C4004',
            'device_id': 'D88',
            'merchant_id': 'M5001',
            'merchant_name': 'QuickMart',
            'amount': 9500.0,
            'currency': 'INR',
            'location': 'Delhi',
            'timestamp': (now - timedelta(days=3)).isoformat(),
            'status': 'REVIEW',
            'channel': 'POS',
            'metadata': {'risk_reason': 'shared_device_recheck'},
        },
        {
            'transaction_id': 'TX4002',
            'account_id': 'A400',
            'card_id': 'C4004',
            'device_id': 'D88',
            'merchant_id': 'M5002',
            'merchant_name': 'Fuel Station',
            'amount': 4200.0,
            'currency': 'INR',
            'location': 'Delhi',
            'timestamp': (now - timedelta(days=7)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'baseline'},
        },
        {
            'transaction_id': 'TX5001',
            'account_id': 'A500',
            'card_id': 'C5005',
            'device_id': 'D99',
            'merchant_id': 'M6001',
            'merchant_name': 'Blue Star Electronics',
            'amount': 15800.0,
            'currency': 'INR',
            'location': 'Chennai',
            'timestamp': (now - timedelta(days=9)).isoformat(),
            'status': 'COMPLETED',
            'channel': 'POS',
            'metadata': {'risk_reason': 'normal_transaction'},
        },
    ]

    fraud_flags = [
        {
            'transaction_id': 'TX1001',
            'account_id': 'A100',
            'risk_level': 'HIGH',
            'rule': 'HIGH_AMOUNT_ANOMALY',
            'flagged_at': (now - timedelta(hours=1)).isoformat(),
            'notes': '85,000 INR exceeded historical average by 20x',
        },
        {
            'transaction_id': 'TX3001',
            'account_id': 'A300',
            'risk_level': 'MEDIUM',
            'rule': 'PREVIOUSLY_FLAGGED',
            'flagged_at': (now - timedelta(days=30)).isoformat(),
            'notes': 'Past suspicious merchant and high-value transaction',
        },
    ]

    investigations = [
        {
            'investigation_id': 'INV-1001',
            'transaction_id': 'TX1001',
            'account_id': 'A100',
            'status': 'OPEN',
            'priority': 'HIGH',
            'created_at': now.isoformat(),
            'assigned_to': 'fraud_ops',
        }
    ]

    agent_decisions = [
        {
            'decision_id': 'DEC-1001',
            'transaction_id': 'TX1001',
            'account_id': 'A100',
            'decision': 'HOLD',
            'risk_score': 0.92,
            'decision_at': now.isoformat(),
        }
    ]

    blocklist = [
        {'entity_id': 'D55', 'entity_type': 'device', 'reason': 'Shared with multiple suspicious transactions'},
        {'entity_id': 'M2001', 'entity_type': 'merchant', 'reason': 'High-risk merchant history'},
    ]

    audit_logs = [
        {
            'audit_id': 'AUD-001',
            'entity_id': 'A100',
            'entity_type': 'account',
            'action': 'transaction_review',
            'timestamp': now.isoformat(),
            'details': 'Triggered high-value anomaly review',
        }
    ]

    return {
        'accounts': accounts,
        'transactions': transactions,
        'fraud_flags': fraud_flags,
        'investigations': investigations,
        'agent_decisions': agent_decisions,
        'blocklist': blocklist,
        'audit_logs': audit_logs,
    }


def seed_mongodb() -> dict[str, Any]:
    db = MongoDBClient.get_db()
    MongoDBClient.ensure_indexes()

    data = build_seed_documents()
    for collection_name, docs in data.items():
        collection = db[collection_name]
        collection.delete_many({})
        if docs:
            collection.insert_many(docs)

    return {
        'status': 'success',
        'collections_inserted': list(data.keys()),
        'accounts': len(data['accounts']),
        'transactions': len(data['transactions']),
        'fraud_flags': len(data['fraud_flags']),
    }


if __name__ == '__main__':
    result = seed_mongodb()
    print(result)
