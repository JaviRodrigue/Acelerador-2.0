import { IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OrganizationMemberRole } from '../../../../database/enums';

export class AssociateUserOrganizationDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty()
  userId: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty()
  organizationId: string;

  @IsEnum(OrganizationMemberRole)
  @IsNotEmpty()
  @ApiProperty({ enum: OrganizationMemberRole })
  role: OrganizationMemberRole;
}
