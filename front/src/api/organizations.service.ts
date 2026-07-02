import api from './auth.service';
import type { Organization, CreateOrganizationDto } from '../types/organization';

export async function getOrganizations(): Promise<Organization[]> {
  const { data } = await api.get<Organization[]>('/organization');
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
