import api from './auth.service';
import type { AppSettings, PublicSettings } from '../types/settings';

export async function getPublicSettings(): Promise<PublicSettings> {
  const { data } = await api.get<PublicSettings>('/settings/public');
  return data;
}

export async function getSettings(): Promise<AppSettings> {
  const { data } = await api.get<AppSettings>('/settings');
  return data;
}

export async function updateSettings(dto: { contactEmail: string }): Promise<AppSettings> {
  const { data } = await api.patch<AppSettings>('/settings', dto);
  return data;
}
