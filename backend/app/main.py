from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.db.mongodb import MongoDBClient
from app.db.neo4j import Neo4jClient
from app.routers.agent import router as agent_router
from app.routers.transactions import router as transactions_router
from app.routers.dashboard import router as dashboard_router

app = FastAPI(title='FinGuard AI', version='0.1.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(agent_router, prefix='/api/agent', tags=['agent'])
app.include_router(transactions_router, prefix='/api/transactions', tags=['transactions'])
app.include_router(dashboard_router, prefix='/api/dashboard', tags=['dashboard'])


@app.get('/health')
def health_check() -> dict:
    mongo_status = MongoDBClient.health_check()
    neo4j_status = Neo4jClient.health_check()
    overall = 'ok' if mongo_status['status'] == 'ok' and neo4j_status['status'] == 'ok' else 'degraded'
    return {
        'status': overall,
        'service': 'finguard-ai',
        'mongodb': 'healthy' if mongo_status['status'] == 'ok' else 'unhealthy',
        'neo4j': 'healthy' if neo4j_status['status'] == 'ok' else 'unhealthy',
        'details': {
            'mongodb': mongo_status,
            'neo4j': neo4j_status,
        },
    }


@app.get('/health/mongodb')
def mongodb_health() -> dict:
    status = MongoDBClient.health_check()
    if status['status'] != 'ok':
        raise HTTPException(status_code=503, detail=status)
    return {'mongodb': 'healthy', 'details': status}


@app.get('/health/neo4j')
def neo4j_health() -> dict:
    status = Neo4jClient.health_check()
    if status['status'] != 'ok':
        raise HTTPException(status_code=503, detail=status)
    return {'neo4j': 'healthy', 'details': status}
