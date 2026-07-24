import api from './auth.service';
import type { CreateEvaluationDto, EvaluationResponse } from '../types/evaluation';

export async function createEvaluation(
  dto: CreateEvaluationDto
): Promise<EvaluationResponse> {
  const { data } = await api.post<EvaluationResponse>('/evaluation', dto);
  return data;
}

export async function getEvaluations(
  editionId?: string
): Promise<EvaluationResponse[]> {
  const { data } = await api.get<EvaluationResponse[]>('/evaluation', {
    params: editionId ? { editionId } : undefined,
  });
  return data;
}
