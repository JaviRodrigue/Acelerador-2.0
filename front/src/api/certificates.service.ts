import { Certificate, CertificateType } from '../types/certificate';
import api from './auth.service';

export async function getMineCertificates(): Promise<Certificate[]> {
  const { data } = await api.get<Certificate[]>('/certificate/mine');
  return data;
}

export async function issueBulkCertificates(
  editionId: string,
  type: CertificateType,
): Promise<{ issued: number; skipped: number }> {
  const { data } = await api.post<{ issued: number; skipped: number }>(
    '/certificate/bulk',
    { editionId, type },
  );
  return data;
}
