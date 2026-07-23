export enum EvaluationResult {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  OUTSTANDING = 'OUTSTANDING',
}

export interface CreateEvaluationDto {
  editionId: string;
  projectId: string;
  observations?: string;
  result: EvaluationResult;
}

export interface EvaluationResponse {
  id: string;
  editionId: string;
  editionName: string;
  projectId: string;
  projectTitle: string;
  evaluatorId: string;
  evaluatorName: string;
  observations: string | null;
  result: EvaluationResult;
  resultLabel: string;
  createdAt: string;
}
