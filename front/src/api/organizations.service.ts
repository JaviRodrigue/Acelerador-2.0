import api from './auth.service';
import type { Organization, CreateOrganizationDto, AssociateUserOrgDto, PaginatedOrganizationResponse, OrganizationListQuery } from '../types/organization';

export async function getOrganizations(query: OrganizationListQuery = {}): Promise<PaginatedOrganizationResponse> {
  const params: Record<string, string | number> = {};
  if (query.type) params.type = query.type;
  if (query.editionId) params.editionId = query.editionId;
  if (query.search) params.search = query.search;
  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  const { data } = await api.get<PaginatedOrganizationResponse>('/organization', { params });
  return data;
}

export async function getAllOrganizations(): Promise<Organization[]> {
  const result = await getOrganizations({ limit: 50 });
  return result.data;
}

export async function getOrganization(id: string): Promise<Organization> {
  const { data } = await api.get<Organization>(`/organization/${id}`);
  return data;
}

export async function createOrganization(dto: CreateOrganizationDto): Promise<Organization> {
  const { data } = await api.post<Organization>('/organization', dto);
  return data;
}

export async function updateOrganization(id: string, dto: Partial<CreateOrganizationDto> & { active?: boolean }): Promise<Organization> {
  const { data } = await api.patch<Organization>(`/organization/${id}`, dto);
  return data;
}

export async function deleteOrganization(id: string): Promise<void> {
  await api.delete(`/organization/${id}`);
}

export async function associateUserOrganization(dto: AssociateUserOrgDto): Promise<void> {
  await api.post('/organization-member/associate', dto);
}

export async function removeOrganizationMember(id: string): Promise<void> {
  await api.delete(`/organization-member/${id}`);
}
