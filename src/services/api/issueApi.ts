import apiClient from './client';
import type { IssueProblem, IssueReport, IssueStatus } from '../../types';

export const ISSUE_PROBLEMS: IssueProblem[] = [
  'Unable to Login',
  'AI Assistant Not Responding',
  'Fraud Detection Issue',
  'Unable to Generate Reports',
  'Dashboard or Page Not Loading',
  'Transaction Analysis Issue',
  'Graph Explorer Issue',
  'Other',
];

export const ADMIN_ISSUE_SYNC_EVENT = 'finguard-admin-issue-sync';
export const ANALYST_ISSUE_SYNC_EVENT = 'finguard-analyst-issue-sync';

export const dispatchAdminIssueSync = () => {
  window.dispatchEvent(new CustomEvent(ADMIN_ISSUE_SYNC_EVENT));
};

export const dispatchAnalystIssueSync = () => {
  window.dispatchEvent(new CustomEvent(ANALYST_ISSUE_SYNC_EVENT));
};

export interface AdminIssuesResponse {
  status: string;
  reports: IssueReport[];
  unread_count: number;
  stats: {
    total: number;
    unread: number;
    new: number;
    in_progress: number;
    resolved: number;
  };
}

export const submitIssueReport = async (payload: {
  problem: IssueProblem;
  description: string;
}): Promise<IssueReport> => {
  const { data } = await apiClient.post<{ report: IssueReport }>('/api/issues', payload);
  dispatchAnalystIssueSync();
  return data.report;
};

export const fetchMyIssueReports = async (): Promise<IssueReport[]> => {
  const { data } = await apiClient.get<{ reports: IssueReport[] }>('/api/issues/mine');
  return data.reports;
};

export const fetchAdminIssueReports = async (params: {
  organization_id?: string;
  status?: string;
  search?: string;
  date?: string;
}): Promise<AdminIssuesResponse> => {
  const { data } = await apiClient.get<AdminIssuesResponse>('/api/admin/issues', { params });
  return data;
};

export const fetchAdminUnreadIssueCount = async (): Promise<{ unread_count: number; new_count: number }> => {
  const { data } = await apiClient.get<{ unread_count: number; new_count: number }>('/api/admin/issues/unread-count');
  return data;
};

export const markIssueReportRead = async (reportId: string): Promise<IssueReport> => {
  const { data } = await apiClient.post<{ report: IssueReport }>(`/api/admin/issues/${encodeURIComponent(reportId)}/read`);
  dispatchAdminIssueSync();
  return data.report;
};

export const markAllIssueReportsRead = async (): Promise<void> => {
  await apiClient.post('/api/admin/issues/mark-all-read');
  dispatchAdminIssueSync();
};

export const updateAdminIssueReport = async (
  reportId: string,
  payload: { status?: IssueStatus; admin_response?: string; is_read?: boolean },
): Promise<IssueReport> => {
  const { data } = await apiClient.patch<{ report: IssueReport }>(
    `/api/admin/issues/${encodeURIComponent(reportId)}`,
    payload,
  );
  dispatchAdminIssueSync();
  return data.report;
};
