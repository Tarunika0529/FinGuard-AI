import os
from typing import Any

from dotenv import find_dotenv, load_dotenv
from pymongo import MongoClient

load_dotenv(find_dotenv(usecwd=True))


class MongoDBClient:
    _instance: MongoClient | None = None

    @classmethod
    def get_client(cls) -> MongoClient:
        if cls._instance is None:
            uri = os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
            cls._instance = MongoClient(uri, serverSelectionTimeoutMS=5000)
        return cls._instance

    @classmethod
    def get_db(cls) -> Any:
        db_name = os.getenv('MONGODB_DATABASE', 'finguard')
        return cls.get_client()[db_name]

    @classmethod
    def ensure_indexes(cls) -> None:
        db = cls.get_db()
        db.transactions.create_index('transaction_id', unique=True)
        db.transactions.create_index('account_id')
        db.transactions.create_index('card_id')
        db.transactions.create_index('device_id')
        db.transactions.create_index('merchant_id')
        db.transactions.create_index('timestamp')

        db.accounts.create_index('account_id', unique=True)
        db.accounts.create_index('card_id')
        db.accounts.create_index('device_id')

        db.fraud_flags.create_index('transaction_id')
        db.fraud_flags.create_index('account_id')

        db.investigations.create_index('transaction_id')
        db.investigations.create_index('account_id')
        db.investigations.create_index('status')

        db.agent_decisions.create_index('transaction_id')
        db.agent_decisions.create_index('account_id')
        db.agent_decisions.create_index('decision_at')

        db.blocklist.create_index('entity_id')
        db.blocklist.create_index('entity_type')

        db.audit_logs.create_index('timestamp')
        db.audit_logs.create_index('entity_id')
        db.audit_logs.create_index('entity_type')

    @classmethod
    def health_check(cls) -> dict[str, Any]:
        try:
            client = cls.get_client()
            client.admin.command('ping')
            db_name = os.getenv('MONGODB_DATABASE', 'finguard')
            database = client[db_name]
            collection_names = database.list_collection_names()
            return {'status': 'ok', 'database': db_name, 'collections': collection_names}
        except Exception as exc:  # pragma: no cover
            return {'status': 'error', 'message': str(exc)}
