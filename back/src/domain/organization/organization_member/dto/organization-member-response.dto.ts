import { OrganizationMember } from '../entities/organization_member.entity';

export class OrganizationMemberResponseDto {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  active: boolean;

  static from(member: OrganizationMember): OrganizationMemberResponseDto {
    const dto = new OrganizationMemberResponseDto();
    dto.id = member.id;
    dto.organizationId = member.organizationId ?? null;
    dto.userId = member.userId ?? null;
    dto.role = member.role ?? null;
    dto.active = member.active ?? null;
    return dto;
  }
}
