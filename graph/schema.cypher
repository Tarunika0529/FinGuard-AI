CREATE CONSTRAINT account_id IF NOT EXISTS FOR (a:Account) REQUIRE a.account_id IS UNIQUE;
CREATE CONSTRAINT transaction_id IF NOT EXISTS FOR (t:Transaction) REQUIRE t.transaction_id IS UNIQUE;
CREATE CONSTRAINT card_id IF NOT EXISTS FOR (c:Card) REQUIRE c.card_id IS UNIQUE;
CREATE CONSTRAINT device_id IF NOT EXISTS FOR (d:Device) REQUIRE d.device_id IS UNIQUE;
CREATE CONSTRAINT merchant_id IF NOT EXISTS FOR (m:Merchant) REQUIRE m.merchant_id IS UNIQUE;
CREATE CONSTRAINT location_name IF NOT EXISTS FOR (l:Location) REQUIRE l.location_name IS UNIQUE;

MERGE (a:Account {account_id: 'A100'})
MERGE (b:Account {account_id: 'A145'})
MERGE (c:Account {account_id: 'A782'})
MERGE (card:Card {card_id: 'C123'})
MERGE (device:Device {device_id: 'D55'})
MERGE (merchant:Merchant {merchant_id: 'M500', merchant_name: 'Example Merchant'})
MERGE (loc:Location {location_name: 'Hyderabad'})
MERGE (tx:Transaction {transaction_id: 'TX1001', amount: 85000})

MERGE (a)-[:OWNS_CARD]->(card)
MERGE (a)-[:USES_DEVICE]->(device)
MERGE (a)-[:MADE]->(tx)
MERGE (tx)-[:USED_CARD]->(card)
MERGE (tx)-[:USED_DEVICE]->(device)
MERGE (tx)-[:AT_MERCHANT]->(merchant)
MERGE (tx)-[:FROM_LOCATION]->(loc)
MERGE (a)-[:ASSOCIATED_WITH]->(b)
MERGE (a)-[:ASSOCIATED_WITH]->(c)
MERGE (b)-[:USES_DEVICE]->(device)
MERGE (c)-[:USES_DEVICE]->(device)
