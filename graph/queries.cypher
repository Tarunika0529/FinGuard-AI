MATCH (a:Account {account_id: $account_id})
OPTIONAL MATCH (a)-[:USES_DEVICE]->(d:Device)<-[:USES_DEVICE]-(other:Account)
OPTIONAL MATCH (a)-[:OWNS_CARD]->(c:Card)<-[:OWNS_CARD]-(otherCard:Account)
OPTIONAL MATCH (a)-[:MADE]->(t:Transaction)-[:AT_MERCHANT]->(m:Merchant)
OPTIONAL MATCH (a)-[:ASSOCIATED_WITH]->(ra:Account)
RETURN {
  shared_device_count: count(DISTINCT d),
  shared_card_count: count(DISTINCT c),
  associated_accounts: collect(DISTINCT ra.account_id),
  recent_merchants: collect(DISTINCT m.merchant_id),
  device_accounts: collect(DISTINCT other.account_id),
  card_accounts: collect(DISTINCT otherCard.account_id)
} AS summary;
