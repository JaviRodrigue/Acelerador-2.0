import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { OrganizationStatus } from '../../../../database/enums';

export class UpdateOrganizationStatusDto {
  @ApiProperty({
    description: 'The status of the organization',
    enum: OrganizationStatus,
    example: OrganizationStatus.ACTIVE,
  })
  @IsEnum(OrganizationStatus)
  status: OrganizationStatus;
}
