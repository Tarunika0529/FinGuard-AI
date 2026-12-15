from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone
from typing import Any

from dotenv import find_dotenv, load_dotenv

from app.core.security import hash_password
from app.db.store import DataStore
from app.services.audit_service import log_activity

load_dotenv(find_dotenv(usecwd=True))


def _iso_days_ago(days: int, hours: int = 0) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days, hours=hours)).isoformat()


def seed_admin_and_platform(verbose: bool = False) -> dict[str, Any]:
    """Idempotent seed for initial ADMIN user, sample organizations, analysts, and org-isolated fraud datasets."""
    admin_email = os.getenv('ADMIN_EMAIL', '').strip().lower()
    admin_password = os.getenv('ADMIN_PASSWORD', '').strip()
    admin_name = os.getenv('ADMIN_NAME', 'Platform Administrator').strip() or 'Platform Administrator'

    if not admin_email or not admin_password:
        raise RuntimeError('ADMIN_EMAIL and ADMIN_PASSWORD environment variables must be set to seed initial Admin.')

    created_admin = False
    existing_admin = DataStore.get_user_by_email(admin_email)
    if not existing_admin:
        DataStore.create_user(
            {
                'user_id': 'USR-ADMIN-001',
                'name': admin_name,
                'email': admin_email,
                'password_hash': hash_password(admin_password),
                'role': 'ADMIN',
                'organization_id': None,
                'status': 'ACTIVE',
                'access_status': 'GRANTED',
                'last_login': None,
                'created_at': _iso_days_ago(30),
            }
        )
        created_admin = True
        log_activity(
            user_id='USR-ADMIN-001',
            actor_name=admin_name,
            actor_email=admin_email,
            actor_role='ADMIN',
            action='ADMIN_SEEDED',
            description=f'Initial platform administrator account provisioned ({admin_email})',
        )

    # Seed sample organizations if empty
    orgs_seeded = 0
    existing_orgs = DataStore.list_organizations()
    for existing_org in existing_orgs:
        if existing_org.get('status') == 'ACTIVE':
            DataStore.update_organization(existing_org['organization_id'], {'status': 'APPROVED'})
    if not existing_orgs:
        sample_orgs = [
            {
                'organization_id': 'ORG-APEX',
                'organization_name': 'Apex Global Bank',
                'organization_type': 'Public Limited Company',
                'registration_number': 'CIN-APEX-2021-8891',
                'official_email': 'security@apexbank.example',
                'alternate_email': 'compliance@apexbank.example',
                'contact_person': 'Vikram Mehta',
                'phone': '+91-22-4091-8800',
                'address': 'Bandra Kurla Complex, Mumbai 400051',
                'city': 'Mumbai',
                'state': 'Maharashtra',
                'country': 'India',
                'postal_code': '400051',
                'requested_analysts': 4,
                'status': 'APPROVED',
                'approved_at': _iso_days_ago(24),
                'approved_by': admin_email,
                'created_at': _iso_days_ago(24),
            },
            {
                'organization_id': 'ORG-MERIDIAN',
                'organization_name': 'Meridian FinServe',
                'organization_type': 'Private Limited Company',
                'registration_number': 'INC-MER-2023-4420',
                'official_email': 'riskops@meridianfin.example',
                'alternate_email': 'ops@meridianfin.example',
                'contact_person': 'Elena Vance',
                'phone': '+1-415-890-4410',
                'address': '550 Market Street, San Francisco, CA 94104',
                'city': 'San Francisco',
                'state': 'California',
                'country': 'United States',
                'postal_code': '94104',
                'requested_analysts': 3,
                'status': 'APPROVED',
                'approved_at': _iso_days_ago(14),
                'approved_by': admin_email,
                'created_at': _iso_days_ago(14),
            },
        ]
        for org in sample_orgs:
            DataStore.create_organization(org)
            orgs_seeded += 1
            log_activity(
                user_id='USR-ADMIN-001',
                actor_name=admin_name,
                actor_email=admin_email,
                actor_role='ADMIN',
                organization_id=org['organization_id'],
                action='ORG_CREATED',
                description=f"Seeded organization {org['organization_name']} ({org['organization_id']})",
                timestamp=org['created_at'],
            )

    # Seed sample Fraud Analysts for each organization if no analysts exist yet
    analysts_seeded = 0
    if not DataStore.list_users(role='ANALYST'):
        default_analyst_pwd = os.getenv('DEFAULT_ANALYST_PASSWORD', 'Analyst@2026!')
        sample_analysts = [
            {
                'user_id': 'USR-ANL-101',
                'name': 'Aisha Nair',
                'email': 'aisha.nair@apexbank.example',
                'password_hash': hash_password(default_analyst_pwd),
                'role': 'ANALYST',
                'organization_id': 'ORG-APEX',
                'status': 'ACTIVE',
                'access_status': 'GRANTED',
                'last_login': _iso_days_ago(0, hours=2),
                'created_at': _iso_days_ago(18),
            },
            {
                'user_id': 'USR-ANL-102',
                'name': 'Priya Raman',
                'email': 'priya.raman@apexbank.example',
                'password_hash': hash_password(default_analyst_pwd),
                'role': 'ANALYST',
                'organization_id': 'ORG-APEX',
                'status': 'ACTIVE',
                'access_status': 'GRANTED',
                'last_login': _iso_days_ago(1, hours=4),
                'created_at': _iso_days_ago(5),
            },
            {
                'user_id': 'USR-ANL-201',
                'name': 'Marcus Chen',
                'email': 'marcus.chen@meridianfin.example',
                'password_hash': hash_password(default_analyst_pwd),
                'role': 'ANALYST',
                'organization_id': 'ORG-MERIDIAN',
                'status': 'ACTIVE',
                'access_status': 'GRANTED',
                'last_login': _iso_days_ago(0, hours=6),
                'created_at': _iso_days_ago(4),
            },
        ]
        for analyst in sample_analysts:
            DataStore.create_user(analyst)
            analysts_seeded += 1
            log_activity(
                user_id='USR-ADMIN-001',
                actor_name=admin_name,
                actor_email=admin_email,
                actor_role='ADMIN',
                organization_id=analyst['organization_id'],
                action='ANALYST_CREATED',
                description=f"Provisioned Fraud Analyst {analyst['name']} ({analyst['email']}) for {analyst['organization_id']}",
                timestamp=analyst['created_at'],
            )

    # Seed sample pending access request if none exist
    if not DataStore.list_access_requests():
        DataStore.create_access_request(
            {
                'request_id': 'REQ-1001',
                'user_id': None,
                'name': 'Kabir Kulkarni',
                'email': 'kabir.kulkarni@apexbank.example',
                'password_hash': hash_password(os.getenv('DEFAULT_ANALYST_PASSWORD', 'Analyst@2026!')),
                'organization_id': 'ORG-APEX',
                'reason': 'Assigned to Apex Global Bank high-value wire fraud desk',
                'status': 'PENDING',
                'requested_at': _iso_days_ago(1),
                'reviewed_at': None,
                'reviewed_by': None,
            }
        )

    # Seed organization-isolated fraud datasets if empty
    if DataStore.count_org_items('transactions') == 0:
        _seed_tenant_fraud_data()

    summary = {
        'status': 'ok',
        'storage_mode': DataStore.backend_mode(),
        'admin_created': created_admin,
        'organizations_seeded': orgs_seeded,
        'analysts_seeded': analysts_seeded,
    }
    if verbose:
        print(summary)
    return summary


def _seed_tenant_fraud_data() -> None:
    # ORG-APEX dataset (mirrors existing FinGuard demo visuals)
    apex_customers = [
        {'id': 'C101', 'customer_id': 'C101', 'organization_id': 'ORG-APEX', 'name': 'Rohan Mehta', 'country': 'India', 'accountCount': 3, 'riskScore': 82, 'fraudCases': 4, 'status': 'Monitoring', 'lastActivity': _iso_days_ago(0, 3)},
        {'id': 'C102', 'customer_id': 'C102', 'organization_id': 'ORG-APEX', 'name': 'Olivia Turner', 'country': 'USA', 'accountCount': 2, 'riskScore': 67, 'fraudCases': 1, 'status': 'Active', 'lastActivity': _iso_days_ago(1, 2)},
        {'id': 'C103', 'customer_id': 'C103', 'organization_id': 'ORG-APEX', 'name': 'Noah Ali', 'country': 'UAE', 'accountCount': 4, 'riskScore': 91, 'fraudCases': 6, 'status': 'Blocked', 'lastActivity': _iso_days_ago(2, 5)},
        {'id': 'C104', 'customer_id': 'C104', 'organization_id': 'ORG-APEX', 'name': 'Emma Brooks', 'country': 'UK', 'accountCount': 2, 'riskScore': 58, 'fraudCases': 1, 'status': 'Active', 'lastActivity': _iso_days_ago(0, 8)},
        {'id': 'C105', 'customer_id': 'C105', 'organization_id': 'ORG-APEX', 'name': 'Arjun Shah', 'country': 'India', 'accountCount': 5, 'riskScore': 86, 'fraudCases': 5, 'status': 'Monitoring', 'lastActivity': _iso_days_ago(1, 6)},
    ]
    apex_transactions = [
        {'id': 'T1024', 'transaction_id': 'T1024', 'organization_id': 'ORG-APEX', 'customerId': 'C101', 'customerName': 'Rohan Mehta', 'customerCountry': 'India', 'merchantId': 'M55', 'merchantName': 'JetWave Travel', 'amount': 842500, 'currency': 'INR', 'date': _iso_days_ago(0, 1), 'timestamp': _iso_days_ago(0, 1), 'country': 'UAE', 'riskScore': 92, 'fraudProbability': 0.94, 'fraudStatus': 'High Risk', 'status': 'Flagged', 'accountId': 'A501', 'account_id': 'A501', 'deviceId': 'D44', 'device_id': 'D44', 'card_id': 'CARD-501', 'ipId': 'IP-192-168-01', 'channel': 'WEB'},
        {'id': 'T1025', 'transaction_id': 'T1025', 'organization_id': 'ORG-APEX', 'customerId': 'C102', 'customerName': 'Olivia Turner', 'customerCountry': 'USA', 'merchantId': 'M21', 'merchantName': 'Vanta Commerce', 'amount': 2840, 'currency': 'USD', 'date': _iso_days_ago(0, 5), 'timestamp': _iso_days_ago(0, 5), 'country': 'USA', 'riskScore': 61, 'fraudProbability': 0.42, 'fraudStatus': 'Review', 'status': 'Pending', 'accountId': 'A502', 'account_id': 'A502', 'deviceId': 'D12', 'device_id': 'D12', 'card_id': 'CARD-502', 'ipId': 'IP-42-82-10', 'channel': 'APP'},
        {'id': 'T1026', 'transaction_id': 'T1026', 'organization_id': 'ORG-APEX', 'customerId': 'C103', 'customerName': 'Noah Ali', 'customerCountry': 'UAE', 'merchantId': 'M12', 'merchantName': 'SwiftPay Market', 'amount': 640000, 'currency': 'AED', 'date': _iso_days_ago(1, 4), 'timestamp': _iso_days_ago(1, 4), 'country': 'UAE', 'riskScore': 88, 'fraudProbability': 0.82, 'fraudStatus': 'Suspicious', 'status': 'Reviewed', 'accountId': 'A503', 'account_id': 'A503', 'deviceId': 'D77', 'device_id': 'D77', 'card_id': 'CARD-503', 'ipId': 'IP-10-44-89', 'channel': 'POS'},
        {'id': 'T1027', 'transaction_id': 'T1027', 'organization_id': 'ORG-APEX', 'customerId': 'C104', 'customerName': 'Emma Brooks', 'customerCountry': 'UK', 'merchantId': 'M77', 'merchantName': 'GreenLeaf Goods', 'amount': 5800, 'currency': 'GBP', 'date': _iso_days_ago(0, 9), 'timestamp': _iso_days_ago(0, 9), 'country': 'Germany', 'riskScore': 48, 'fraudProbability': 0.24, 'fraudStatus': 'Legitimate', 'status': 'Cleared', 'accountId': 'A504', 'account_id': 'A504', 'deviceId': 'D09', 'device_id': 'D09', 'card_id': 'CARD-504', 'ipId': 'IP-45-112-09', 'channel': 'POS'},
        {'id': 'T1028', 'transaction_id': 'T1028', 'organization_id': 'ORG-APEX', 'customerId': 'C105', 'customerName': 'Arjun Shah', 'customerCountry': 'India', 'merchantId': 'M12', 'merchantName': 'SwiftPay Market', 'amount': 1258000, 'currency': 'INR', 'date': _iso_days_ago(2, 2), 'timestamp': _iso_days_ago(2, 2), 'country': 'India', 'riskScore': 93, 'fraudProbability': 0.96, 'fraudStatus': 'High Risk', 'status': 'Flagged', 'accountId': 'A505', 'account_id': 'A505', 'deviceId': 'D44', 'device_id': 'D44', 'card_id': 'CARD-505', 'ipId': 'IP-192-168-01', 'channel': 'WIRE'},
    ]
    apex_accounts = [
        {'account_id': 'A501', 'organization_id': 'ORG-APEX', 'customer_id': 'C101', 'customer_name': 'Rohan Mehta', 'status': 'ACTIVE', 'risk_score': 0.84, 'device_id': 'D44', 'card_id': 'CARD-501'},
        {'account_id': 'A502', 'organization_id': 'ORG-APEX', 'customer_id': 'C102', 'customer_name': 'Olivia Turner', 'status': 'ACTIVE', 'risk_score': 0.42, 'device_id': 'D12', 'card_id': 'CARD-502'},
        {'account_id': 'A503', 'organization_id': 'ORG-APEX', 'customer_id': 'C103', 'customer_name': 'Noah Ali', 'status': 'MONITORING', 'risk_score': 0.88, 'device_id': 'D77', 'card_id': 'CARD-503'},
        {'account_id': 'A504', 'organization_id': 'ORG-APEX', 'customer_id': 'C104', 'customer_name': 'Emma Brooks', 'status': 'ACTIVE', 'risk_score': 0.24, 'device_id': 'D09', 'card_id': 'CARD-504'},
        {'account_id': 'A505', 'organization_id': 'ORG-APEX', 'customer_id': 'C105', 'customer_name': 'Arjun Shah', 'status': 'ACTIVE', 'risk_score': 0.93, 'device_id': 'D44', 'card_id': 'CARD-505'},
    ]
    apex_alerts = [
        {'id': 'AL-4401', 'alert_id': 'AL-4401', 'organization_id': 'ORG-APEX', 'type': 'High Risk Transaction', 'priority': 'Critical', 'transactionId': 'T1024', 'customer': 'Rohan Mehta', 'assignedAnalyst': 'Aisha Nair', 'timestamp': _iso_days_ago(0, 1), 'status': 'New'},
        {'id': 'AL-4402', 'alert_id': 'AL-4402', 'organization_id': 'ORG-APEX', 'type': 'Fraud Ring Detected', 'priority': 'High', 'transactionId': 'T1028', 'customer': 'Arjun Shah', 'assignedAnalyst': 'Priya Raman', 'timestamp': _iso_days_ago(2, 1), 'status': 'Investigating'},
        {'id': 'AL-4403', 'alert_id': 'AL-4403', 'organization_id': 'ORG-APEX', 'type': 'Blacklisted Device', 'priority': 'High', 'transactionId': 'T1026', 'customer': 'Noah Ali', 'assignedAnalyst': 'Aisha Nair', 'timestamp': _iso_days_ago(1, 3), 'status': 'Resolved'},
        {'id': 'AL-4404', 'alert_id': 'AL-4404', 'organization_id': 'ORG-APEX', 'type': 'Suspicious IP', 'priority': 'Medium', 'transactionId': 'T1025', 'customer': 'Olivia Turner', 'assignedAnalyst': 'Priya Raman', 'timestamp': _iso_days_ago(0, 4), 'status': 'New'},
    ]
    apex_investigations = [
        {'id': 'INV-901', 'investigation_id': 'INV-901', 'organization_id': 'ORG-APEX', 'transactionId': 'T1024', 'transaction_id': 'T1024', 'account_id': 'A501', 'customer': 'Rohan Mehta', 'analyst': 'Aisha Nair', 'risk': 92, 'status': 'Investigating', 'timestamp': _iso_days_ago(0, 1)},
        {'id': 'INV-902', 'investigation_id': 'INV-902', 'organization_id': 'ORG-APEX', 'transactionId': 'T1028', 'transaction_id': 'T1028', 'account_id': 'A505', 'customer': 'Arjun Shah', 'analyst': 'Priya Raman', 'risk': 93, 'status': 'Open', 'timestamp': _iso_days_ago(2, 1)},
        {'id': 'INV-903', 'investigation_id': 'INV-903', 'organization_id': 'ORG-APEX', 'transactionId': 'T1026', 'transaction_id': 'T1026', 'account_id': 'A503', 'customer': 'Noah Ali', 'analyst': 'Aisha Nair', 'risk': 88, 'status': 'Escalated', 'timestamp': _iso_days_ago(1, 2)},
    ]
    apex_reports = [
        {
            'id': 'CASE-1001',
            'report_id': 'CASE-1001',
            'organization_id': 'ORG-APEX',
            'investigationId': 'INV-901',
            'transaction': 'T1024',
            'customer': 'Rohan Mehta',
            'assignedAnalyst': 'Aisha Nair',
            'priority': 'Critical',
            'status': 'Investigating',
            'createdAt': _iso_days_ago(0, 2),
            'updatedAt': _iso_days_ago(0, 1),
            'evidence': ['Shared device D44 linked to 7 accounts', 'IP 192.xxx used across 5 customers', 'Merchant JetWave Travel flagged'],
            'notes': 'Multi-account activity and rapid velocity indicate coordinated fraud ring.',
            'recommendedAction': 'Freeze funding account and perform KYC verification. Escalate to AML review.',
        }
    ]
    apex_graph_nodes = [
        {'id': 'C101', 'node_id': 'ORG-APEX:C101', 'organization_id': 'ORG-APEX', 'type': 'Customer', 'label': 'Rohan Mehta', 'riskScore': 82, 'fraudHistory': 4, 'connections': 7},
        {'id': 'A501', 'node_id': 'ORG-APEX:A501', 'organization_id': 'ORG-APEX', 'type': 'Account', 'label': 'A501', 'riskScore': 88, 'fraudHistory': 3, 'connections': 5},
        {'id': 'T1024', 'node_id': 'ORG-APEX:T1024', 'organization_id': 'ORG-APEX', 'type': 'Transaction', 'label': 'T1024', 'riskScore': 92, 'fraudHistory': 2, 'connections': 4},
        {'id': 'M55', 'node_id': 'ORG-APEX:M55', 'organization_id': 'ORG-APEX', 'type': 'Merchant', 'label': 'JetWave Travel', 'riskScore': 89, 'fraudHistory': 6, 'connections': 3},
        {'id': 'D44', 'node_id': 'ORG-APEX:D44', 'organization_id': 'ORG-APEX', 'type': 'Device', 'label': 'D44', 'riskScore': 90, 'fraudHistory': 5, 'connections': 8},
        {'id': 'IP-192-168-01', 'node_id': 'ORG-APEX:IP-192-168-01', 'organization_id': 'ORG-APEX', 'type': 'IP Address', 'label': '192.xxx', 'riskScore': 87, 'fraudHistory': 5, 'connections': 6},
    ]
    apex_graph_edges = [
        {'id': 'e1', 'edge_id': 'ORG-APEX:e1', 'organization_id': 'ORG-APEX', 'source': 'C101', 'target': 'A501', 'type': 'OWNS', 'risk': 80},
        {'id': 'e2', 'edge_id': 'ORG-APEX:e2', 'organization_id': 'ORG-APEX', 'source': 'A501', 'target': 'T1024', 'type': 'MADE', 'risk': 88},
        {'id': 'e3', 'edge_id': 'ORG-APEX:e3', 'organization_id': 'ORG-APEX', 'source': 'T1024', 'target': 'M55', 'type': 'USED_MERCHANT', 'risk': 84},
        {'id': 'e4', 'edge_id': 'ORG-APEX:e4', 'organization_id': 'ORG-APEX', 'source': 'C101', 'target': 'D44', 'type': 'USED', 'risk': 90},
        {'id': 'e5', 'edge_id': 'ORG-APEX:e5', 'organization_id': 'ORG-APEX', 'source': 'C101', 'target': 'IP-192-168-01', 'type': 'USED', 'risk': 86},
        {'id': 'e6', 'edge_id': 'ORG-APEX:e6', 'organization_id': 'ORG-APEX', 'source': 'D44', 'target': 'IP-192-168-01', 'type': 'SHARED_IP', 'risk': 92},
        {'id': 'e7', 'edge_id': 'ORG-APEX:e7', 'organization_id': 'ORG-APEX', 'source': 'C101', 'target': 'T1024', 'type': 'INVOLVED_IN_FRAUD', 'risk': 95},
    ]
    apex_datasets = [
        {'dataset_id': 'DS-APEX-01', 'organization_id': 'ORG-APEX', 'name': 'apex_wire_q4_2026.csv', 'record_count': 48200, 'uploaded_by': 'aisha.nair@apexbank.example', 'uploaded_at': _iso_days_ago(3)},
    ]

    # ORG-MERIDIAN dataset (strictly isolated from ORG-APEX)
    meridian_customers = [
        {'id': 'C801', 'customer_id': 'C801', 'organization_id': 'ORG-MERIDIAN', 'name': 'Liam Gallagher', 'country': 'USA', 'accountCount': 2, 'riskScore': 78, 'fraudCases': 2, 'status': 'Monitoring', 'lastActivity': _iso_days_ago(0, 4)},
        {'id': 'C802', 'customer_id': 'C802', 'organization_id': 'ORG-MERIDIAN', 'name': 'Sophia Patel', 'country': 'Canada', 'accountCount': 1, 'riskScore': 34, 'fraudCases': 0, 'status': 'Active', 'lastActivity': _iso_days_ago(1, 2)},
        {'id': 'C803', 'customer_id': 'C803', 'organization_id': 'ORG-MERIDIAN', 'name': 'Daniel Wu', 'country': 'Singapore', 'accountCount': 3, 'riskScore': 94, 'fraudCases': 5, 'status': 'Blocked', 'lastActivity': _iso_days_ago(0, 7)},
    ]
    meridian_transactions = [
        {'id': 'M9001', 'transaction_id': 'M9001', 'organization_id': 'ORG-MERIDIAN', 'customerId': 'C803', 'customerName': 'Daniel Wu', 'customerCountry': 'Singapore', 'merchantId': 'MM-10', 'merchantName': 'CryptoVault Exchange', 'amount': 142500, 'currency': 'USD', 'date': _iso_days_ago(0, 2), 'timestamp': _iso_days_ago(0, 2), 'country': 'Singapore', 'riskScore': 95, 'fraudProbability': 0.91, 'fraudStatus': 'High Risk', 'status': 'Flagged', 'accountId': 'AM-803', 'account_id': 'AM-803', 'deviceId': 'DM-99', 'device_id': 'DM-99', 'card_id': 'CARD-803', 'ipId': 'IP-172-16-44', 'channel': 'API'},
        {'id': 'M9002', 'transaction_id': 'M9002', 'organization_id': 'ORG-MERIDIAN', 'customerId': 'C801', 'customerName': 'Liam Gallagher', 'customerCountry': 'USA', 'merchantId': 'MM-12', 'merchantName': 'NorthStar Freight', 'amount': 18900, 'currency': 'USD', 'date': _iso_days_ago(1, 1), 'timestamp': _iso_days_ago(1, 1), 'country': 'USA', 'riskScore': 72, 'fraudProbability': 0.58, 'fraudStatus': 'Suspicious', 'status': 'Pending', 'accountId': 'AM-801', 'account_id': 'AM-801', 'deviceId': 'DM-21', 'device_id': 'DM-21', 'card_id': 'CARD-801', 'ipId': 'IP-198-51-10', 'channel': 'ACH'},
        {'id': 'M9003', 'transaction_id': 'M9003', 'organization_id': 'ORG-MERIDIAN', 'customerId': 'C802', 'customerName': 'Sophia Patel', 'customerCountry': 'Canada', 'merchantId': 'MM-15', 'merchantName': 'CloudSuite SaaS', 'amount': 1240, 'currency': 'USD', 'date': _iso_days_ago(2, 3), 'timestamp': _iso_days_ago(2, 3), 'country': 'Canada', 'riskScore': 22, 'fraudProbability': 0.11, 'fraudStatus': 'Legitimate', 'status': 'Cleared', 'accountId': 'AM-802', 'account_id': 'AM-802', 'deviceId': 'DM-11', 'device_id': 'DM-11', 'card_id': 'CARD-802', 'ipId': 'IP-203-0-113', 'channel': 'CARD'},
    ]
    meridian_accounts = [
        {'account_id': 'AM-801', 'organization_id': 'ORG-MERIDIAN', 'customer_id': 'C801', 'customer_name': 'Liam Gallagher', 'status': 'ACTIVE', 'risk_score': 0.72, 'device_id': 'DM-21', 'card_id': 'CARD-801'},
        {'account_id': 'AM-802', 'organization_id': 'ORG-MERIDIAN', 'customer_id': 'C802', 'customer_name': 'Sophia Patel', 'status': 'ACTIVE', 'risk_score': 0.18, 'device_id': 'DM-11', 'card_id': 'CARD-802'},
        {'account_id': 'AM-803', 'organization_id': 'ORG-MERIDIAN', 'customer_id': 'C803', 'customer_name': 'Daniel Wu', 'status': 'BLOCKED', 'risk_score': 0.95, 'device_id': 'DM-99', 'card_id': 'CARD-803'},
    ]
    meridian_alerts = [
        {'id': 'AL-M801', 'alert_id': 'AL-M801', 'organization_id': 'ORG-MERIDIAN', 'type': 'Large Transaction', 'priority': 'Critical', 'transactionId': 'M9001', 'customer': 'Daniel Wu', 'assignedAnalyst': 'Marcus Chen', 'timestamp': _iso_days_ago(0, 2), 'status': 'New'},
        {'id': 'AL-M802', 'alert_id': 'AL-M802', 'organization_id': 'ORG-MERIDIAN', 'type': 'Suspicious Merchant', 'priority': 'High', 'transactionId': 'M9002', 'customer': 'Liam Gallagher', 'assignedAnalyst': 'Marcus Chen', 'timestamp': _iso_days_ago(1, 0), 'status': 'Investigating'},
    ]
    meridian_investigations = [
        {'id': 'INV-M501', 'investigation_id': 'INV-M501', 'organization_id': 'ORG-MERIDIAN', 'transactionId': 'M9001', 'transaction_id': 'M9001', 'account_id': 'AM-803', 'customer': 'Daniel Wu', 'analyst': 'Marcus Chen', 'risk': 95, 'status': 'Escalated', 'timestamp': _iso_days_ago(0, 2)},
    ]
    meridian_reports = [
        {
            'id': 'CASE-M201',
            'report_id': 'CASE-M201',
            'organization_id': 'ORG-MERIDIAN',
            'investigationId': 'INV-M501',
            'transaction': 'M9001',
            'customer': 'Daniel Wu',
            'assignedAnalyst': 'Marcus Chen',
            'priority': 'Critical',
            'status': 'Escalated',
            'createdAt': _iso_days_ago(0, 2),
            'updatedAt': _iso_days_ago(0, 1),
            'evidence': ['API burst transfers to CryptoVault Exchange', 'Device DM-99 flagged across offshore endpoints'],
            'notes': 'Meridian FinServe high-velocity API transfer requires OFAC and AML hold.',
            'recommendedAction': 'Suspend API payout keys and file SAR.',
        }
    ]
    meridian_graph_nodes = [
        {'id': 'C803', 'node_id': 'ORG-MERIDIAN:C803', 'organization_id': 'ORG-MERIDIAN', 'type': 'Customer', 'label': 'Daniel Wu', 'riskScore': 94, 'fraudHistory': 5, 'connections': 4},
        {'id': 'AM-803', 'node_id': 'ORG-MERIDIAN:AM-803', 'organization_id': 'ORG-MERIDIAN', 'type': 'Account', 'label': 'AM-803', 'riskScore': 95, 'fraudHistory': 4, 'connections': 3},
        {'id': 'M9001', 'node_id': 'ORG-MERIDIAN:M9001', 'organization_id': 'ORG-MERIDIAN', 'type': 'Transaction', 'label': 'M9001', 'riskScore': 95, 'fraudHistory': 2, 'connections': 3},
        {'id': 'DM-99', 'node_id': 'ORG-MERIDIAN:DM-99', 'organization_id': 'ORG-MERIDIAN', 'type': 'Device', 'label': 'DM-99', 'riskScore': 91, 'fraudHistory': 3, 'connections': 4},
    ]
    meridian_graph_edges = [
        {'id': 'me1', 'edge_id': 'ORG-MERIDIAN:me1', 'organization_id': 'ORG-MERIDIAN', 'source': 'C803', 'target': 'AM-803', 'type': 'OWNS', 'risk': 90},
        {'id': 'me2', 'edge_id': 'ORG-MERIDIAN:me2', 'organization_id': 'ORG-MERIDIAN', 'source': 'AM-803', 'target': 'M9001', 'type': 'MADE', 'risk': 95},
        {'id': 'me3', 'edge_id': 'ORG-MERIDIAN:me3', 'organization_id': 'ORG-MERIDIAN', 'source': 'C803', 'target': 'DM-99', 'type': 'USED', 'risk': 91},
    ]
    meridian_datasets = [
        {'dataset_id': 'DS-MERIDIAN-01', 'organization_id': 'ORG-MERIDIAN', 'name': 'meridian_api_ledger_2026.csv', 'record_count': 19450, 'uploaded_by': 'marcus.chen@meridianfin.example', 'uploaded_at': _iso_days_ago(2)},
    ]

    fraud_flags = [
        {'flag_id': 'FLG-101', 'organization_id': 'ORG-APEX', 'transaction_id': 'T1024', 'account_id': 'A501', 'risk_level': 'HIGH', 'rule': 'HIGH_AMOUNT_ANOMALY', 'flagged_at': _iso_days_ago(0, 1)},
        {'flag_id': 'FLG-201', 'organization_id': 'ORG-MERIDIAN', 'transaction_id': 'M9001', 'account_id': 'AM-803', 'risk_level': 'HIGH', 'rule': 'OFFSHORE_API_VELOCITY', 'flagged_at': _iso_days_ago(0, 2)},
    ]

    for doc in apex_customers + meridian_customers:
        DataStore.upsert_org_item('customers', 'customer_id', doc)
    for doc in apex_transactions + meridian_transactions:
        DataStore.upsert_org_item('transactions', 'transaction_id', doc)
    for doc in apex_accounts + meridian_accounts:
        DataStore.upsert_org_item('accounts', 'account_id', doc)
    for doc in apex_alerts + meridian_alerts:
        DataStore.upsert_org_item('alerts', 'alert_id', doc)
    for doc in apex_investigations + meridian_investigations:
        DataStore.upsert_org_item('investigations', 'investigation_id', doc)
    for doc in apex_reports + meridian_reports:
        DataStore.upsert_org_item('reports', 'report_id', doc)
    for doc in apex_graph_nodes + meridian_graph_nodes:
        DataStore.upsert_org_item('graph_nodes', 'node_id', doc)
    for doc in apex_graph_edges + meridian_graph_edges:
        DataStore.upsert_org_item('graph_edges', 'edge_id', doc)
    for doc in apex_datasets + meridian_datasets:
        DataStore.upsert_org_item('datasets', 'dataset_id', doc)
    for doc in fraud_flags:
        DataStore.upsert_org_item('fraud_flags', 'flag_id', doc)


if __name__ == '__main__':
    seed_admin_and_platform(verbose=True)
