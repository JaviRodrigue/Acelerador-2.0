import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';
import { CertificateType } from '../../../../database/enums';

export class BulkCertificateDto {
  @ApiProperty({
    description: 'The ID of the edition',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  editionId: string;

  @ApiProperty({
    description: 'The type of the certificate',
    enum: CertificateType,
  })
  @IsEnum(CertificateType)
  type: CertificateType;
}
