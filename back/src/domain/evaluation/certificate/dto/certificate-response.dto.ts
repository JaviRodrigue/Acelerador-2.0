import { ApiProperty } from '@nestjs/swagger';
import { Certificate } from '../entities/certificate.entity';
import { CertificateType } from '../../../../database/enums';

export class CertificateResponseDto {
  @ApiProperty({
    description: 'The ID of the certificate',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  id: string;

  @ApiProperty({
    description: 'The type of the certificate',
    enum: CertificateType,
  })
  type: CertificateType;

  @ApiProperty({
    description: 'The label for the certificate type',
    example: 'Certificado de participación',
  })
  typeLabel: string;

  @ApiProperty({
    description: 'The ID of the edition',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  editionId: string;

  @ApiProperty({
    description: 'The name of the edition',
    example: 'Edition 2024',
  })
  editionName: string;

  @ApiProperty({
    description: 'The date the certificate was issued',
    example: '2024-07-21T14:00:00.000Z',
  })
  issuedAt: Date;

  static from(
    certificate: Certificate,
    editionName: string,
  ): CertificateResponseDto {
    const dto = new CertificateResponseDto();
    dto.id = certificate.id;
    dto.type = certificate.type;
    dto.editionId = certificate.editionId;
    dto.editionName = editionName;
    dto.issuedAt = certificate.issuedAt;

    const typeLabels: Record<CertificateType, string> = {
      [CertificateType.PARTICIPATION]: 'Certificado de participación',
      [CertificateType.MENTORSHIP]: 'Certificado de mentoría',
      [CertificateType.JUDGE]: 'Certificado de jurado',
    };

    dto.typeLabel = typeLabels[certificate.type];

    return dto;
  }
}
