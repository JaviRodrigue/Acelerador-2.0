import api from './auth.service';
import type { Organization, CreateOrganizationDto, AssociateUserOrgDto } from '../types/organization';

export async function getOrganizations(type?: string, editionId?: string): Promise<Organization[]> {
  const params: Record<string, string> = {};
  if (type) params.type = type;
  if (editionId) params.editionId = editionId;
  const { data } = await api.get<Organization[]>('/organization', { params });
  return data;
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
