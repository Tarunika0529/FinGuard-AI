from __future__ import annotations

from typing import Any

from app.db.neo4j import Neo4jClient


def seed_neo4j() -> dict[str, Any]:
    driver = Neo4jClient.get_driver()
    with driver.session(database='neo4j') as session:
        session.run("MATCH (n) DETACH DELETE n")

        for statement in [
            "CREATE CONSTRAINT account_id IF NOT EXISTS FOR (a:Account) REQUIRE a.account_id IS UNIQUE",
            "CREATE CONSTRAINT transaction_id IF NOT EXISTS FOR (t:Transaction) REQUIRE t.transaction_id IS UNIQUE",
            "CREATE CONSTRAINT card_id IF NOT EXISTS FOR (c:Card) REQUIRE c.card_id IS UNIQUE",
            "CREATE CONSTRAINT device_id IF NOT EXISTS FOR (d:Device) REQUIRE d.device_id IS UNIQUE",
            "CREATE CONSTRAINT merchant_id IF NOT EXISTS FOR (m:Merchant) REQUIRE m.merchant_id IS UNIQUE",
            "CREATE CONSTRAINT location_name IF NOT EXISTS FOR (l:Location) REQUIRE l.location_name IS UNIQUE",
        ]:
            session.run(statement)

        session.run(
            """
            MERGE (a100:Account {account_id: 'A100', customer_name: 'Aarav Nair'})
            MERGE (a200:Account {account_id: 'A200', customer_name: 'Meera Kapoor'})
            MERGE (a300:Account {account_id: 'A300', customer_name: 'Rohan Shah'})
            MERGE (a400:Account {account_id: 'A400', customer_name: 'Neha Singh'})
            MERGE (a500:Account {account_id: 'A500', customer_name: 'Vikram Iyer'})

            MERGE (card100:Card {card_id: 'C1001'})
            MERGE (card200:Card {card_id: 'C2002'})
            MERGE (card300:Card {card_id: 'C3003'})
            MERGE (card400:Card {card_id: 'C4004'})
            MERGE (card500:Card {card_id: 'C5005'})

            MERGE (device55:Device {device_id: 'D55'})
            MERGE (device77:Device {device_id: 'D77'})
            MERGE (device88:Device {device_id: 'D88'})
            MERGE (device99:Device {device_id: 'D99'})

            MERGE (merchant1:Merchant {merchant_id: 'M2001', merchant_name: 'Airtel Recharge'})
            MERGE (merchant2:Merchant {merchant_id: 'M2002', merchant_name: 'Metro Grocery'})
            MERGE (merchant3:Merchant {merchant_id: 'M2003', merchant_name: 'City Pharmacy'})
            MERGE (merchant4:Merchant {merchant_id: 'M2004', merchant_name: 'Bookstore'})
            MERGE (merchant5:Merchant {merchant_id: 'M2005', merchant_name: 'Online Travel'})
            MERGE (merchant6:Merchant {merchant_id: 'M3001', merchant_name: 'Vijay Sales'})
            MERGE (merchant7:Merchant {merchant_id: 'M3002', merchant_name: 'Hotel Booking'})
            MERGE (merchant8:Merchant {merchant_id: 'M4001', merchant_name: 'Premium Electronics'})
            MERGE (merchant9:Merchant {merchant_id: 'M5001', merchant_name: 'QuickMart'})
            MERGE (merchant10:Merchant {merchant_id: 'M5002', merchant_name: 'Fuel Station'})
            MERGE (merchant11:Merchant {merchant_id: 'M6001', merchant_name: 'Blue Star Electronics'})

            MERGE (locHyderabad:Location {location_name: 'Hyderabad'})
            MERGE (locBengaluru:Location {location_name: 'Bengaluru'})
            MERGE (locMumbai:Location {location_name: 'Mumbai'})
            MERGE (locDelhi:Location {location_name: 'Delhi'})
            MERGE (locChennai:Location {location_name: 'Chennai'})

            MERGE (tx1001:Transaction {transaction_id: 'TX1001', account_id: 'A100', amount: 85000.0, timestamp: datetime()})
            MERGE (tx1002:Transaction {transaction_id: 'TX1002', account_id: 'A100', amount: 2000.0, timestamp: datetime()})
            MERGE (tx1003:Transaction {transaction_id: 'TX1003', account_id: 'A100', amount: 3500.0, timestamp: datetime()})
            MERGE (tx1004:Transaction {transaction_id: 'TX1004', account_id: 'A100', amount: 4200.0, timestamp: datetime()})
            MERGE (tx1005:Transaction {transaction_id: 'TX1005', account_id: 'A100', amount: 2800.0, timestamp: datetime()})
            MERGE (tx2001:Transaction {transaction_id: 'TX2001', account_id: 'A200', amount: 32000.0, timestamp: datetime()})
            MERGE (tx2002:Transaction {transaction_id: 'TX2002', account_id: 'A200', amount: 18000.0, timestamp: datetime()})
            MERGE (tx3001:Transaction {transaction_id: 'TX3001', account_id: 'A300', amount: 41250.0, timestamp: datetime(), is_flagged: true})
            MERGE (tx3002:Transaction {transaction_id: 'TX3002', account_id: 'A300', amount: 17500.0, timestamp: datetime()})
            MERGE (tx4001:Transaction {transaction_id: 'TX4001', account_id: 'A400', amount: 9500.0, timestamp: datetime()})
            MERGE (tx4002:Transaction {transaction_id: 'TX4002', account_id: 'A400', amount: 4200.0, timestamp: datetime()})
            MERGE (tx5001:Transaction {transaction_id: 'TX5001', account_id: 'A500', amount: 15800.0, timestamp: datetime()})

            MERGE (a100)-[:OWNS_CARD]->(card100)
            MERGE (a200)-[:OWNS_CARD]->(card200)
            MERGE (a300)-[:OWNS_CARD]->(card300)
            MERGE (a400)-[:OWNS_CARD]->(card400)
            MERGE (a500)-[:OWNS_CARD]->(card500)

            MERGE (a100)-[:USES_DEVICE]->(device55)
            MERGE (a200)-[:USES_DEVICE]->(device55)
            MERGE (a300)-[:USES_DEVICE]->(device77)
            MERGE (a400)-[:USES_DEVICE]->(device88)
            MERGE (a500)-[:USES_DEVICE]->(device99)

            MERGE (a100)-[:MADE]->(tx1001)
            MERGE (a100)-[:MADE]->(tx1002)
            MERGE (a100)-[:MADE]->(tx1003)
            MERGE (a100)-[:MADE]->(tx1004)
            MERGE (a100)-[:MADE]->(tx1005)
            MERGE (a200)-[:MADE]->(tx2001)
            MERGE (a200)-[:MADE]->(tx2002)
            MERGE (a300)-[:MADE]->(tx3001)
            MERGE (a300)-[:MADE]->(tx3002)
            MERGE (a400)-[:MADE]->(tx4001)
            MERGE (a400)-[:MADE]->(tx4002)
            MERGE (a500)-[:MADE]->(tx5001)

            MERGE (tx1001)-[:USED_CARD]->(card100)
            MERGE (tx1002)-[:USED_CARD]->(card100)
            MERGE (tx1003)-[:USED_CARD]->(card100)
            MERGE (tx1004)-[:USED_CARD]->(card100)
            MERGE (tx1005)-[:USED_CARD]->(card100)
            MERGE (tx2001)-[:USED_CARD]->(card200)
            MERGE (tx2002)-[:USED_CARD]->(card200)
            MERGE (tx3001)-[:USED_CARD]->(card300)
            MERGE (tx3002)-[:USED_CARD]->(card300)
            MERGE (tx4001)-[:USED_CARD]->(card400)
            MERGE (tx4002)-[:USED_CARD]->(card400)
            MERGE (tx5001)-[:USED_CARD]->(card500)

            MERGE (tx1001)-[:USED_DEVICE]->(device55)
            MERGE (tx1002)-[:USED_DEVICE]->(device55)
            MERGE (tx1003)-[:USED_DEVICE]->(device55)
            MERGE (tx1004)-[:USED_DEVICE]->(device55)
            MERGE (tx1005)-[:USED_DEVICE]->(device55)
            MERGE (tx2001)-[:USED_DEVICE]->(device55)
            MERGE (tx2002)-[:USED_DEVICE]->(device55)
            MERGE (tx3001)-[:USED_DEVICE]->(device77)
            MERGE (tx3002)-[:USED_DEVICE]->(device77)
            MERGE (tx4001)-[:USED_DEVICE]->(device88)
            MERGE (tx4002)-[:USED_DEVICE]->(device88)
            MERGE (tx5001)-[:USED_DEVICE]->(device99)

            MERGE (tx1001)-[:AT_MERCHANT]->(merchant1)
            MERGE (tx1002)-[:AT_MERCHANT]->(merchant2)
            MERGE (tx1003)-[:AT_MERCHANT]->(merchant3)
            MERGE (tx1004)-[:AT_MERCHANT]->(merchant4)
            MERGE (tx1005)-[:AT_MERCHANT]->(merchant5)
            MERGE (tx2001)-[:AT_MERCHANT]->(merchant6)
            MERGE (tx2002)-[:AT_MERCHANT]->(merchant7)
            MERGE (tx3001)-[:AT_MERCHANT]->(merchant8)
            MERGE (tx3002)-[:AT_MERCHANT]->(merchant8)
            MERGE (tx4001)-[:AT_MERCHANT]->(merchant9)
            MERGE (tx4002)-[:AT_MERCHANT]->(merchant10)
            MERGE (tx5001)-[:AT_MERCHANT]->(merchant11)

            MERGE (tx1001)-[:FROM_LOCATION]->(locHyderabad)
            MERGE (tx1002)-[:FROM_LOCATION]->(locHyderabad)
            MERGE (tx1003)-[:FROM_LOCATION]->(locHyderabad)
            MERGE (tx1004)-[:FROM_LOCATION]->(locHyderabad)
            MERGE (tx1005)-[:FROM_LOCATION]->(locHyderabad)
            MERGE (tx2001)-[:FROM_LOCATION]->(locBengaluru)
            MERGE (tx2002)-[:FROM_LOCATION]->(locBengaluru)
            MERGE (tx3001)-[:FROM_LOCATION]->(locMumbai)
            MERGE (tx3002)-[:FROM_LOCATION]->(locMumbai)
            MERGE (tx4001)-[:FROM_LOCATION]->(locDelhi)
            MERGE (tx4002)-[:FROM_LOCATION]->(locDelhi)
            MERGE (tx5001)-[:FROM_LOCATION]->(locChennai)

            MERGE (a100)-[:ASSOCIATED_WITH]->(a200)
            MERGE (a100)-[:ASSOCIATED_WITH]->(a300)
            MERGE (a200)-[:ASSOCIATED_WITH]->(a400)
            MERGE (a400)-[:ASSOCIATED_WITH]->(a100)
            """
        )

    return {'status': 'success', 'seeded': True}


if __name__ == '__main__':
    print(seed_neo4j())
