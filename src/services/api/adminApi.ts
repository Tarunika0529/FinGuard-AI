import apiClient from './client';
import type {
  AccessRequest,
  ActivityLog,
  AdminOverviewResponse,
  Organization,
  OrgStatus,
  PlatformSettings,
  User,
  UserStatus,
} from '../../types';

export const fetchAdminOverview = async (): Promise<AdminOverviewResponse> => {
  const { data } = await apiClient.get<AdminOverviewResponse>('/api/admin/overview');
  return data;
};

export const fetchOrganizations = async (search = '', status = 'ALL'): Promise<Organization[]> => {
  const { data } = await apiClient.get<{ organizations: Organization[] }>('/api/admin/organizations', {
    params: { search, status },
  });
  return data.organizations;
};

export const createOrganization = async (payload: {
  organization_id?: string;
  organization_name: string;
  organization_type?: string;
  registration_number?: string;
  official_email: string;
  alternate_email?: string;
  contact_person: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  requested_analysts?: number;
  status: OrgStatus;
}): Promise<Organization> => {
  const { data } = await apiClient.post<{ organization: Organization }>('/api/admin/organizations', payload);
  return data.organization;
};

export const fetchOrganizationDetail = async (organizationId: string): Promise<{ organization: Organization; analysts: User[] }> => {
  const { data } = await apiClient.get<{ organization: Organization; analysts: User[] }>(`/api/admin/organizations/${encodeURIComponent(organizationId)}`);
  return data;
};

export const updateOrganization = async (
  organizationId: string,
  payload: Partial<Omit<Organization, 'organization_id' | 'created_at'>>,
): Promise<Organization> => {
  const { data } = await apiClient.put<{ organization: Organization }>(`/api/admin/organizations/${encodeURIComponent(organizationId)}`, payload);
  return data.organization;
};

export const updateOrganizationStatus = async (organizationId: string, status: OrgStatus): Promise<Organization> => {
  const { data } = await apiClient.patch<{ organization: Organization }>(
    `/api/admin/organizations/${encodeURIComponent(organizationId)}/status`,
    { status },
  );
  return data.organization;
};

export const approveOrganization = async (organizationId: string): Promise<{ organization: Organization; message: string }> => {
  const { data } = await apiClient.post<{ organization: Organization; message: string }>(
    `/api/admin/organizations/${encodeURIComponent(organizationId)}/approve`,
  );
  return data;
};

export const rejectOrganization = async (
  organizationId: string,
  reason: string,
): Promise<{ organization: Organization; message: string }> => {
  const { data } = await apiClient.post<{ organization: Organization; message: string }>(
    `/api/admin/organizations/${encodeURIComponent(organizationId)}/reject`,
    { reason },
  );
  return data;
};

export const requestOrganizationInfo = async (
  organizationId: string,
  message: string,
): Promise<{ organization: Organization; message: string }> => {
  const { data } = await apiClient.post<{ organization: Organization; message: string }>(
    `/api/admin/organizations/${encodeURIComponent(organizationId)}/request-info`,
    { message },
  );
  return data;
};

export const fetchAnalysts = async (search = '', organizationId = 'ALL', status = 'ALL'): Promise<User[]> => {
  const { data } = await apiClient.get<{ analysts: User[] }>('/api/admin/analysts', {
    params: { search, organization_id: organizationId, status },
  });
  return data.analysts;
};

export const createAnalyst = async (payload: {
  name: string;
  email: string;
  password: string;
  organization_id: string;
  status: UserStatus;
}): Promise<User> => {
  const { data } = await apiClient.post<{ analyst: User }>('/api/admin/analysts', payload);
  return data.analyst;
};

export const updateAnalyst = async (
  userId: string,
  payload: { name?: string; email?: string; organization_id?: string; status?: UserStatus },
): Promise<User> => {
  const { data } = await apiClient.put<{ analyst: User }>(`/api/admin/analysts/${encodeURIComponent(userId)}`, payload);
  return data.analyst;
};

export const updateAnalystStatus = async (userId: string, status: UserStatus): Promise<User> => {
  const { data } = await apiClient.patch<{ analyst: User }>(
    `/api/admin/analysts/${encodeURIComponent(userId)}/status`,
    { status },
  );
  return data.analyst;
};

export const resetAnalystPassword = async (userId: string, newPassword: string): Promise<string> => {
  const { data } = await apiClient.post<{ message: string }>(
    `/api/admin/analysts/${encodeURIComponent(userId)}/reset-password`,
    { new_password: newPassword },
  );
  return data.message;
};

export const fetchAccessOverview = async (): Promise<{
  organizations: Organization[];
  pending_organizations?: Organization[];
  approved_organizations: Organization[];
  analysts: User[];
  access_requests: AccessRequest[];
  access_history: ActivityLog[];
}> => {
  const { data } = await apiClient.get('/api/admin/access');
  return data;
};

export const createAccessAccount = async (payload: {
  name: string;
  email: string;
  organization_id: string;
  status: UserStatus;
}): Promise<{ analyst: User; activation_token: string; activation_link: string }> => {
  const { data } = await apiClient.post('/api/admin/access/accounts', payload);
  return data;
};

export const regenerateActivationLink = async (
  userId: string,
): Promise<{ activation_token: string; activation_link: string }> => {
  const { data } = await apiClient.post(`/api/admin/access/accounts/${encodeURIComponent(userId)}/activation-link`);
  return data;
};

export const grantAnalystAccess = async (userId: string, organizationId?: string): Promise<User> => {
  const { data } = await apiClient.post<{ analyst: User }>(
    `/api/admin/access/analysts/${encodeURIComponent(userId)}/grant`,
    { organization_id: organizationId },
  );
  return data.analyst;
};

export const revokeAnalystAccess = async (userId: string, reason?: string): Promise<User> => {
  const { data } = await apiClient.post<{ analyst: User }>(
    `/api/admin/access/analysts/${encodeURIComponent(userId)}/revoke`,
    { reason },
  );
  return data.analyst;
};

export const approveAccessRequest = async (requestId: string, organizationId?: string): Promise<User> => {
  const { data } = await apiClient.post<{ analyst: User }>(
    `/api/admin/access/requests/${encodeURIComponent(requestId)}/approve`,
    { organization_id: organizationId },
  );
  return data.analyst;
};

export const rejectAccessRequest = async (requestId: string, reason?: string): Promise<void> => {
  await apiClient.post(`/api/admin/access/requests/${encodeURIComponent(requestId)}/reject`, { reason });
};

export const fetchAdminSettings = async (): Promise<{
  settings: PlatformSettings;
  admin: User;
  storage_mode: string;
}> => {
  const { data } = await apiClient.get('/api/admin/settings');
  return data;
};

export const updateAdminSettings = async (patch: Partial<PlatformSettings>): Promise<PlatformSettings> => {
  const { data } = await apiClient.put<{ settings: PlatformSettings }>('/api/admin/settings', patch);
  return data.settings;
};

export const changeAdminPassword = async (currentPassword: string, newPassword: string): Promise<string> => {
  const { data } = await apiClient.post<{ message: string }>('/api/admin/settings/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  });
  return data.message;
};
