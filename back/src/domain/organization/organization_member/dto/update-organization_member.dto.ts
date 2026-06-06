import { PartialType } from '@nestjs/swagger';
import { CreateOrganizationMemberDto } from './create-organization_member.dto';

export class UpdateOrganizationMemberDto extends PartialType(
  CreateOrganizationMemberDto,
) {}
