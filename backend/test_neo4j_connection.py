import os
from dotenv import load_dotenv
from app.db.neo4j import Neo4jClient

load_dotenv()

print("Testing Neo4j connection...")
print("URI:", os.getenv("NEO4J_URI"))
print("Username:", os.getenv("NEO4J_USERNAME"))
print("Database:", os.getenv("NEO4J_DATABASE"))

result = Neo4jClient.health_check()

print("Neo4j health check:")
print(result)

Neo4jClient.close()