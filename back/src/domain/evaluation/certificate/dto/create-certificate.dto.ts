import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsUUID } from 'class-validator';
import { CertificateType } from '../../../../database/enums';

export class CreateCertificateDto {
  @ApiProperty({
    description: 'The type of the certificate',
    enum: CertificateType,
  })
  @IsEnum(CertificateType)
  type: CertificateType;

  @ApiProperty({
    description: 'The ID of the user',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'The ID of the edition',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  editionId: string;

  @ApiProperty({
    description: 'The date the certificate was issued',
    example: '2024-07-21T14:00:00.000Z',
  })
  @IsDate()
  issuedAt: Date;
}

