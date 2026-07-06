import { Certificate } from '../types/certificate';
import api from './auth.service';

export async function getMineCertificates(): Promise<Certificate[]> {
  const { data } = await api.get<Certificate[]>('/certificate/mine');
  return data;
}
