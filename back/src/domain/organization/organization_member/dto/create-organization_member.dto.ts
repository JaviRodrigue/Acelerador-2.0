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
  @ApiProperty({
    description: 'The ID of the organization',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0001',
  })
  organizationId: string;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    description: 'The ID of the user',
    example: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeee0002',
  })
  userId: string;

  @IsEnum(OrganizationMemberRole)
  @IsNotEmpty()
  @ApiProperty({
    enum: OrganizationMemberRole,
    description: 'The role of the user in the organization',
    example: OrganizationMemberRole.COLLABORATOR,
  })
  role: OrganizationMemberRole;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'The job title of the user',
    example: 'Software Engineer',
    required: false,
  })
  jobTitle?: string;
}
