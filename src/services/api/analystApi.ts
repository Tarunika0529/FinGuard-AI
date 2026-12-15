import apiClient from './client';
import type { Alert, Customer, FraudCase, GraphEdge, GraphNode, Investigation, Transaction } from '../../types';

export interface DashboardSummaryResponse {
  status: string;
  organization_id: string | null;
  organization_name?: string | null;
  summary: {
    total_transactions: number;
    high_risk_transactions: number;
    flagged_transactions: number;
    high_risk_customers: number;
    active_cases: number;
    total_alerts: number;
  };
  risk_distribution: Array<{ name: string; value: number }>;
  fraud_by_country: Array<{ country: string; fraud: number }>;
  fraud_by_merchant: Array<{ merchant: string; value: number }>;
  recent_alerts: Alert[];
  recent_investigations: Investigation[];
}

export const fetchDashboardSummary = async (): Promise<DashboardSummaryResponse> => {
  const { data } = await apiClient.get<DashboardSummaryResponse>('/api/dashboard/summary');
  return data;
};

export const fetchOrgTransactions = async (search = '', country = 'All'): Promise<Transaction[]> => {
  const { data } = await apiClient.get<{ transactions: Transaction[] }>('/api/transactions', {
    params: { search, country },
  });
  return data.transactions;
};

export const fetchOrgTransactionById = async (id: string): Promise<Transaction> => {
  const { data } = await apiClient.get<{ data: Transaction }>(`/api/transactions/${encodeURIComponent(id)}`);
  return data.data;
};

export const fetchOrgCustomers = async (search = '', status = 'All'): Promise<Customer[]> => {
  const { data } = await apiClient.get<{ customers: Customer[] }>('/api/customers', {
    params: { search, status },
  });
  return data.customers;
};

export const fetchOrgCustomerDetail = async (id: string): Promise<{
  customer: Customer;
  transactions: Transaction[];
  accounts: Array<{ account_id: string; status: string; risk_score: number; device_id: string }>;
}> => {
  const { data } = await apiClient.get(`/api/customers/${encodeURIComponent(id)}`);
  return data;
};

export const fetchOrgInvestigations = async (): Promise<Investigation[]> => {
  const { data } = await apiClient.get<{ investigations: Investigation[] }>('/api/investigations');
  return data.investigations;
};

export const fetchOrgAlerts = async (): Promise<Alert[]> => {
  const { data } = await apiClient.get<{ alerts: Alert[] }>('/api/alerts');
  return data.alerts;
};

export const fetchOrgReports = async (): Promise<FraudCase[]> => {
  const { data } = await apiClient.get<{ reports: FraudCase[] }>('/api/reports');
  return data.reports;
};

export const fetchOrgGraph = async (entityType = 'All'): Promise<{ nodes: GraphNode[]; edges: GraphEdge[] }> => {
  const { data } = await apiClient.get<{ nodes: GraphNode[]; edges: GraphEdge[] }>('/api/graph', {
    params: { entity_type: entityType },
  });
  return data;
};

export const fetchOrgAnalytics = async (): Promise<{
  risk_distribution: Array<{ name: string; value: number }>;
  fraud_by_country: Array<{ country: string; fraud: number }>;
  fraud_by_merchant: Array<{ merchant: string; value: number }>;
  transaction_count: number;
  high_risk_count: number;
}> => {
  const { data } = await apiClient.get('/api/analytics');
  return data;
};
