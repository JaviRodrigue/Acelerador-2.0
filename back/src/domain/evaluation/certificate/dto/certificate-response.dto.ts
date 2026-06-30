import { Certificate } from '../entities/certificate.entity';
import { CertificateType } from '../../../../database/enums';

export class CertificateResponseDto {
  id: string;
  type: CertificateType;
  typeLabel: string;
  editionId: string;
  editionName: string;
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
