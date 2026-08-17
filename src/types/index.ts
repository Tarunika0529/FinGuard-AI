export type ThemeMode = 'light' | 'dark';
export type UserRole = 'Fraud Analyst' | 'Administrator';
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TransactionStatus = 'Pending' | 'Flagged' | 'Reviewed' | 'Cleared';
export type InvestigationStatus = 'Open' | 'Investigating' | 'Escalated' | 'Resolved' | 'Closed';
export type AlertStatus = 'New' | 'Investigating' | 'Resolved' | 'Dismissed';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string;
}

export interface Customer {
  id: string;
  name: string;
  country: string;
  accountCount: number;
  riskScore: number;
  fraudCases: number;
  status: 'Active' | 'Monitoring' | 'Blocked';
  lastActivity: string;
}

export interface Account {
  id: string;
  customerId: string;
  accountType: string;
  balance: number;
  currency: string;
  status: 'Active' | 'Frozen' | 'Monitoring';
}

export interface Merchant {
  id: string;
  name: string;
  country: string;
  category: string;
  riskScore: number;
  fraudProbability: number;
}

export interface Device {
  id: string;
  model: string;
  os: string;
  riskScore: number;
}

export interface IPAddress {
  id: string;
  value: string;
  country: string;
  riskScore: number;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  customerCountry: string;
  merchantId: string;
  merchantName: string;
  amount: number;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
  date: string;
  country: string;
  riskScore: number;
  fraudProbability: number;
  fraudStatus: 'Suspicious' | 'Review' | 'Legitimate' | 'High Risk';
  status: TransactionStatus;
  accountId: string;
  deviceId: string;
  ipId: string;
}

export interface Alert {
  id: string;
  type: 'High Risk Transaction' | 'Fraud Ring Detected' | 'Blacklisted Device' | 'Suspicious IP' | 'Large Transaction' | 'Suspicious Merchant';
  priority: Severity;
  transactionId: string;
  customer: string;
  assignedAnalyst: string;
  timestamp: string;
  status: AlertStatus;
}

export interface Investigation {
  id: string;
  transactionId: string;
  customer: string;
  analyst: string;
  risk: number;
  status: InvestigationStatus;
  timestamp: string;
}

export interface GraphNode {
  id: string;
  type: 'Customer' | 'Account' | 'Transaction' | 'Merchant' | 'Device' | 'IP Address';
  label: string;
  riskScore: number;
  fraudHistory: number;
  connections: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  risk: number;
}

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  threshold: string;
  status: 'Active' | 'Monitoring';
}

export interface RiskAssessment {
  riskScore: number;
  fraudProbability: number;
  riskLevel: RiskLevel;
  confidence: number;
  riskFactors: string[];
  modelVersion: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface InvestigationReport {
  id: string;
  title: string;
  summary: string;
  generatedAt: string;
  riskScore: number;
  probability: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: 'alert' | 'investigation' | 'system' | 'report';
}

export interface FraudCase {
  id: string;
  investigationId: string;
  transaction: string;
  customer: string;
  assignedAnalyst: string;
  priority: Severity;
  status: InvestigationStatus;
  createdAt: string;
  updatedAt: string;
  evidence: string[];
  notes: string;
  recommendedAction: string;
}

export interface GraphEvidence {
  question: string;
  entities: string[];
  relatedEntities: string[];
  summary: string;
}

export interface HistoricalCase {
  id: string;
  title: string;
  description: string;
  similarity: number;
}

export interface InvestigationContext {
  transaction: Transaction;
  riskAssessment: RiskAssessment;
  gnnAnalysis: { fraudRings: string[]; suspiciousClusters: string[]; networkRisk: number };
  connectedEntities: GraphNode[];
  graphEvidence: GraphEvidence[];
  historicalCases: HistoricalCase[];
  aiExplanation: string;
  recommendedActions: string[];
}
