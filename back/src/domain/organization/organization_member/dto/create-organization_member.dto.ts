import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OrganizationMemberRole } from '../../../../database/enums';

export class CreateOrganizationMemberDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty()
  organizationId: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty()
  userId: string;

  @IsEnum(OrganizationMemberRole)
  @IsNotEmpty()
  @ApiProperty({ enum: OrganizationMemberRole })
  role: OrganizationMemberRole;

  @IsString()
  @IsOptional()
  @ApiProperty()
  jobTitle?: string;
}
