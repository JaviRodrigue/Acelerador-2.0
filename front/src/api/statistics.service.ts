import publicApi from './public.api.service';

export interface Statistics {
  editions: number;
  organizations: number;
  teams: number;
  participants: number;
}

export async function getStatistics(): Promise<Statistics> {
  const { data } = await publicApi.get<Statistics>('/statistics');
  return data;
}

