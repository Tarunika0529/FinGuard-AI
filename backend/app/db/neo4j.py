import os
from typing import Any

from dotenv import find_dotenv, load_dotenv
from neo4j import GraphDatabase

load_dotenv(find_dotenv(usecwd=True))


class Neo4jClient:
    _driver: Any | None = None

    @classmethod
    def get_driver(cls) -> Any:
        if cls._driver is None:
            uri = os.getenv('NEO4J_URI', 'bolt://localhost:7687')
            username = os.getenv('NEO4J_USERNAME', 'neo4j')
            password = os.getenv('NEO4J_PASSWORD', 'password')
            cls._driver = GraphDatabase.driver(uri, auth=(username, password), connection_acquisition_timeout=10)
        return cls._driver

    @classmethod
    def close(cls) -> None:
        if cls._driver is not None:
            cls._driver.close()
            cls._driver = None

    @classmethod
    def health_check(cls) -> dict[str, Any]:
        try:
            with cls.get_driver().session(database=os.getenv('NEO4J_DATABASE', 'neo4j')) as session:
                result = session.run('RETURN 1 AS ok')
                value = result.single()['ok']
                return {'status': 'ok', 'result': value, 'database': os.getenv('NEO4J_DATABASE', 'neo4j')}
        except Exception as exc:  # pragma: no cover
            return {'status': 'error', 'message': str(exc)}
