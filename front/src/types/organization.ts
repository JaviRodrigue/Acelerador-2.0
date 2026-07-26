export type OrganizationType = 'NGO' | 'COMPANY' | 'EDUCATIONAL_INSTITUTION';

export interface OrgMember {
  id: string;
  userId: string;
  jobTitle: string | null;
  role: string;
  active: boolean;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  description: string | null;
  active: boolean;
  createdAt: string;
  members: OrgMember[];
  editions: { id: string; name: string }[];
}

export interface CreateOrganizationReferentDto {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
}

export interface CreateOrganizationDto {
  name: string;
  type: OrganizationType;
  description?: string;
  referents?: CreateOrganizationReferentDto[];
}

export const ORG_TYPE_LABELS: Record<OrganizationType, string> = {
  NGO: 'ONG',
  COMPANY: 'Empresa',
  EDUCATIONAL_INSTITUTION: 'Inst. Educativa',
};

export interface AssociateUserOrgDto {
  userId: string;
  organizationId: string;
  role: string;
}

export const ORG_MEMBER_ROLE_LABELS: Record<string, string> = {
  REPRESENTATIVE: 'Representante',
  COORDINATOR: 'Coordinador',
  COLLABORATOR: 'Colaborador',
};

export const ORG_TYPE_COLORS: Record<OrganizationType, 'success' | 'info' | 'warning'> = {
  NGO: 'success',
  COMPANY: 'info',
  EDUCATIONAL_INSTITUTION: 'warning',
};

export interface OrganizationListQuery {
  type?: OrganizationType;
  editionId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedOrganizationResponse {
  data: Organization[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
