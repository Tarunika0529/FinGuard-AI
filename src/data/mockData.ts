import { Alert, Customer, FraudCase, FraudRule, GraphEdge, GraphNode, Investigation, Merchant, NotificationItem, Transaction, User } from '../types';

export const mockUsers: User[] = [
  { user_id: 'U101', name: 'Aisha Nair', email: 'aisha@finguard.ai', role: 'ANALYST', organization_id: 'ORG-APEX', status: 'ACTIVE', access_status: 'GRANTED', last_login: '2026-08-15T09:20:00Z' },
  { user_id: 'U102', name: 'Marcus Chen', email: 'marcus@finguard.ai', role: 'ADMIN', organization_id: null, status: 'ACTIVE', access_status: 'GRANTED', last_login: '2026-08-16T13:10:00Z' },
  { user_id: 'U103', name: 'Priya Raman', email: 'priya@finguard.ai', role: 'ANALYST', organization_id: 'ORG-APEX', status: 'ACTIVE', access_status: 'GRANTED', last_login: '2026-08-16T08:05:00Z' },
];

export const mockCustomers: Customer[] = [
  { id: 'C101', name: 'Rohan Mehta', country: 'India', accountCount: 3, riskScore: 82, fraudCases: 4, status: 'Monitoring', lastActivity: '2026-08-16T10:45:00Z' },
  { id: 'C102', name: 'Olivia Turner', country: 'USA', accountCount: 2, riskScore: 67, fraudCases: 1, status: 'Active', lastActivity: '2026-08-15T18:00:00Z' },
  { id: 'C103', name: 'Noah Ali', country: 'UAE', accountCount: 4, riskScore: 91, fraudCases: 6, status: 'Blocked', lastActivity: '2026-08-14T09:10:00Z' },
  { id: 'C104', name: 'Emma Brooks', country: 'UK', accountCount: 2, riskScore: 58, fraudCases: 1, status: 'Active', lastActivity: '2026-08-16T12:00:00Z' },
  { id: 'C105', name: 'Arjun Shah', country: 'India', accountCount: 5, riskScore: 86, fraudCases: 5, status: 'Monitoring', lastActivity: '2026-08-15T16:30:00Z' },
];

export const mockMerchants: Merchant[] = [
  { id: 'M55', name: 'JetWave Travel', country: 'UAE', category: 'Travel', riskScore: 89, fraudProbability: 0.77 },
  { id: 'M21', name: 'Vanta Commerce', country: 'Singapore', category: 'Retail', riskScore: 74, fraudProbability: 0.62 },
  { id: 'M12', name: 'SwiftPay Market', country: 'USA', category: 'Marketplace', riskScore: 91, fraudProbability: 0.81 },
  { id: 'M77', name: 'GreenLeaf Goods', country: 'India', category: 'Lifestyle', riskScore: 55, fraudProbability: 0.38 },
];

export const mockTransactions: Transaction[] = [
  { id: 'T1024', customerId: 'C101', customerName: 'Rohan Mehta', customerCountry: 'India', merchantId: 'M55', merchantName: 'JetWave Travel', amount: 842500, currency: 'INR', date: '2026-08-16T13:10:00Z', country: 'UAE', riskScore: 92, fraudProbability: 0.94, fraudStatus: 'High Risk', status: 'Flagged', accountId: 'A501', deviceId: 'D44', ipId: 'IP-192-168-01' },
  { id: 'T1025', customerId: 'C102', customerName: 'Olivia Turner', customerCountry: 'USA', merchantId: 'M21', merchantName: 'Vanta Commerce', amount: 2840, currency: 'USD', date: '2026-08-15T22:00:00Z', country: 'USA', riskScore: 61, fraudProbability: 0.42, fraudStatus: 'Review', status: 'Pending', accountId: 'A502', deviceId: 'D12', ipId: 'IP-42-82-10' },
  { id: 'T1026', customerId: 'C103', customerName: 'Noah Ali', customerCountry: 'UAE', merchantId: 'M12', merchantName: 'SwiftPay Market', amount: 640000, currency: 'AED', date: '2026-08-14T18:25:00Z', country: 'UAE', riskScore: 88, fraudProbability: 0.82, fraudStatus: 'Suspicious', status: 'Reviewed', accountId: 'A503', deviceId: 'D77', ipId: 'IP-10-44-89' },
  { id: 'T1027', customerId: 'C104', customerName: 'Emma Brooks', customerCountry: 'UK', merchantId: 'M77', merchantName: 'GreenLeaf Goods', amount: 5800, currency: 'GBP', date: '2026-08-16T07:48:00Z', country: 'Germany', riskScore: 48, fraudProbability: 0.24, fraudStatus: 'Legitimate', status: 'Cleared', accountId: 'A504', deviceId: 'D09', ipId: 'IP-45-112-09' },
  { id: 'T1028', customerId: 'C105', customerName: 'Arjun Shah', customerCountry: 'India', merchantId: 'M12', merchantName: 'SwiftPay Market', amount: 1258000, currency: 'INR', date: '2026-08-13T11:15:00Z', country: 'India', riskScore: 93, fraudProbability: 0.96, fraudStatus: 'High Risk', status: 'Flagged', accountId: 'A505', deviceId: 'D44', ipId: 'IP-192-168-01' },
];

export const mockAlerts: Alert[] = [
  { id: 'AL-4401', type: 'High Risk Transaction', priority: 'Critical', transactionId: 'T1024', customer: 'Rohan Mehta', assignedAnalyst: 'Aisha Nair', timestamp: '2026-08-16T13:12:00Z', status: 'New' },
  { id: 'AL-4402', type: 'Fraud Ring Detected', priority: 'High', transactionId: 'T1028', customer: 'Arjun Shah', assignedAnalyst: 'Priya Raman', timestamp: '2026-08-13T11:35:00Z', status: 'Investigating' },
  { id: 'AL-4403', type: 'Blacklisted Device', priority: 'High', transactionId: 'T1026', customer: 'Noah Ali', assignedAnalyst: 'Aisha Nair', timestamp: '2026-08-14T18:35:00Z', status: 'Resolved' },
  { id: 'AL-4404', type: 'Suspicious IP', priority: 'Medium', transactionId: 'T1025', customer: 'Olivia Turner', assignedAnalyst: 'Priya Raman', timestamp: '2026-08-15T22:20:00Z', status: 'New' },
];

export const mockInvestigations: Investigation[] = [
  { id: 'INV-901', transactionId: 'T1024', customer: 'Rohan Mehta', analyst: 'Aisha Nair', risk: 92, status: 'Investigating', timestamp: '2026-08-16T13:18:00Z' },
  { id: 'INV-902', transactionId: 'T1028', customer: 'Arjun Shah', analyst: 'Priya Raman', risk: 93, status: 'Open', timestamp: '2026-08-13T11:40:00Z' },
  { id: 'INV-903', transactionId: 'T1026', customer: 'Noah Ali', analyst: 'Aisha Nair', risk: 88, status: 'Escalated', timestamp: '2026-08-14T18:40:00Z' },
];

export const mockFraudRules: FraudRule[] = [
  { id: 'R1', name: 'High-value transaction threshold', description: 'Transaction amount > ₹500,000', threshold: '₹500,000', status: 'Active' },
  { id: 'R2', name: 'Shared device pattern', description: 'Multiple accounts using same device', threshold: '3 accounts', status: 'Active' },
  { id: 'R3', name: 'Shared IP cluster', description: 'Multiple accounts using same IP', threshold: '5 accounts', status: 'Monitoring' },
  { id: 'R4', name: 'High-risk country anomaly', description: 'Cross-border transactions to high-risk countries', threshold: 'Country risk > 8', status: 'Active' },
];

export const mockNotifications: NotificationItem[] = [
  { id: 'N1', title: 'New Fraud Alert', message: 'High-risk transaction T1024 requires review.', time: '2 min ago', isRead: false, type: 'alert' },
  { id: 'N2', title: 'Investigation Assigned', message: 'INV-901 assigned to Aisha Nair.', time: '15 min ago', isRead: false, type: 'investigation' },
  { id: 'N3', title: 'Report Generated', message: 'Case summary exported to analysts.', time: '1 hour ago', isRead: true, type: 'report' },
  { id: 'N4', title: 'Model Status', message: 'Fraud model v4.7 running normally.', time: 'Today', isRead: true, type: 'system' },
];

export const mockCaseData: FraudCase[] = [
  {
    id: 'CASE-1001',
    investigationId: 'INV-901',
    transaction: 'T1024',
    customer: 'Rohan Mehta',
    assignedAnalyst: 'Aisha Nair',
    priority: 'Critical',
    status: 'Investigating',
    createdAt: '2026-08-16T13:18:00Z',
    updatedAt: '2026-08-16T13:45:00Z',
    evidence: ['Shared device D44 linked to 7 accounts', 'IP 192.xxx used across 5 customers', 'Merchant JetWave Travel flagged'],
    notes: 'Multi-account activity and rapid velocity indicate coordinated fraud ring. Verify account ownership and merchant legitimacy.',
    recommendedAction: 'Freeze funding account and perform KYC verification. Escalate to AML review.',
  },
];

export const mockGraphNodes: GraphNode[] = [
  { id: 'C101', type: 'Customer', label: 'Rohan Mehta', riskScore: 82, fraudHistory: 4, connections: 7 },
  { id: 'A501', type: 'Account', label: 'A501', riskScore: 88, fraudHistory: 3, connections: 5 },
  { id: 'T1024', type: 'Transaction', label: 'T1024', riskScore: 92, fraudHistory: 2, connections: 4 },
  { id: 'M55', type: 'Merchant', label: 'JetWave Travel', riskScore: 89, fraudHistory: 6, connections: 3 },
  { id: 'D44', type: 'Device', label: 'D44', riskScore: 90, fraudHistory: 5, connections: 8 },
  { id: 'IP-192-168-01', type: 'IP Address', label: '192.xxx', riskScore: 87, fraudHistory: 5, connections: 6 },
];

export const mockGraphEdges: GraphEdge[] = [
  { id: 'e1', source: 'C101', target: 'A501', type: 'OWNS', risk: 80 },
  { id: 'e2', source: 'A501', target: 'T1024', type: 'MADE', risk: 88 },
  { id: 'e3', source: 'T1024', target: 'M55', type: 'USED_MERCHANT', risk: 84 },
  { id: 'e4', source: 'C101', target: 'D44', type: 'USED', risk: 90 },
  { id: 'e5', source: 'C101', target: 'IP-192-168-01', type: 'USED', risk: 86 },
  { id: 'e6', source: 'D44', target: 'IP-192-168-01', type: 'SHARED_IP', risk: 92 },
  { id: 'e7', source: 'C101', target: 'T1024', type: 'INVOLVED_IN_FRAUD', risk: 95 },
];

export const mockFraudRulesList: FraudRule[] = [
  ...mockFraudRules,
  { id: 'R5', name: 'Rapid transaction frequency', description: 'Multiple transfers within 15 minutes', threshold: '5 transfers / 15m', status: 'Active' },
  { id: 'R6', name: 'Destination account review', description: 'Recipient has prior fraud case', threshold: '1 prior case', status: 'Monitoring' },
  { id: 'R7', name: 'Mule account indicator', description: 'New account with high-risk velocity', threshold: '3 patterns', status: 'Active' },
];

export const dashboardStatCards = [
  { title: 'Total Transactions', value: '2.84M', change: '+12.4%', previous: 'vs last month', indicator: 'Low risk' },
  { title: 'Fraudulent Transactions', value: '18.6K', change: '+8.9%', previous: 'vs prior period', indicator: 'Elevated' },
  { title: 'High-Risk Customers', value: '1,842', change: '+6.3%', previous: 'vs last month', indicator: 'Critical' },
  { title: 'Active Fraud Cases', value: '284', change: '+4.1%', previous: 'vs last month', indicator: 'In review' },
  { title: 'Fraud Rings Detected', value: '19', change: '+2.6%', previous: 'vs prior period', indicator: 'Monitored' },
  { title: 'AI Investigations Completed', value: '431', change: '+18.2%', previous: 'vs last month', indicator: 'Excellent' },
];

export const fraudTrendData = [
  { name: 'Jan', fraud: 220, volume: 3200 },
  { name: 'Feb', fraud: 250, volume: 3500 },
  { name: 'Mar', fraud: 340, volume: 4100 },
  { name: 'Apr', fraud: 460, volume: 4300 },
  { name: 'May', fraud: 520, volume: 4700 },
  { name: 'Jun', fraud: 610, volume: 4850 },
  { name: 'Jul', fraud: 670, volume: 5000 },
  { name: 'Aug', fraud: 780, volume: 5300 },
];

export const riskDistribution = [
  { name: 'Low', value: 32 },
  { name: 'Medium', value: 24 },
  { name: 'High', value: 29 },
  { name: 'Critical', value: 15 },
];

export const fraudByCountry = [
  { country: 'India', fraud: 420 },
  { country: 'USA', fraud: 290 },
  { country: 'UK', fraud: 210 },
  { country: 'UAE', fraud: 180 },
  { country: 'Singapore', fraud: 130 },
];

export const fraudByMerchant = [
  { merchant: 'JetWave Travel', value: 76 },
  { merchant: 'SwiftPay Market', value: 67 },
  { merchant: 'Vanta Commerce', value: 53 },
  { merchant: 'GreenLeaf Goods', value: 32 },
];
