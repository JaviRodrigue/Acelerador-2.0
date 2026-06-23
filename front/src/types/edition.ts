export type EditionStatus = 'planificacion' | 'convocatoria' | 'equipos' | 'ejecucion' | 'evaluacion' | 'cierre';

export interface Edition {
  id: string;
  name: string;
  description?: string;
  status: EditionStatus;
  startDate: string;
  endDate: string;
  teamsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEditionDto {
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: EditionStatus;
}
