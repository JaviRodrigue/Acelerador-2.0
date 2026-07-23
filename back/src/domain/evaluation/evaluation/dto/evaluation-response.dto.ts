import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EvaluationResult } from '../../../../database/enums';

export class EvaluationResponseDto {
  @ApiProperty({ description: 'Evaluation ID' })
  id: string;

  @ApiProperty({ description: 'Edition ID' })
  editionId: string;

  @ApiProperty({ description: 'Edition name' })
  editionName: string;

  @ApiProperty({ description: 'Project ID' })
  projectId: string;

  @ApiProperty({ description: 'Project title' })
  projectTitle: string;

  @ApiProperty({ description: 'Evaluator ID' })
  evaluatorId: string;

  @ApiProperty({ description: 'Evaluator full name' })
  evaluatorName: string;

  @ApiPropertyOptional({ description: 'Observations or comments', nullable: true })
  observations: string | null;

  @ApiProperty({ description: 'Evaluation result', enum: EvaluationResult })
  result: EvaluationResult;

  @ApiProperty({ description: 'Human-readable result label' })
  resultLabel: string;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  static from(evaluation: any): EvaluationResponseDto {
    const dto = new EvaluationResponseDto();
    dto.id = evaluation?.id;
    dto.editionId = evaluation?.editionId;
    dto.editionName = evaluation?.edition?.name ?? '';
    dto.projectId = evaluation?.projectId;
    dto.projectTitle = evaluation?.project?.title ?? '';
    dto.evaluatorId = evaluation?.evaluatorId;
    
    const firstName = evaluation?.evaluator?.firstName ?? '';
    const lastName = evaluation?.evaluator?.lastName ?? '';
    dto.evaluatorName = `${firstName} ${lastName}`.trim();

    dto.observations = evaluation?.observations ?? null;
    dto.result = evaluation?.result;

    const resultLabels: Record<EvaluationResult, string> = {
      [EvaluationResult.PENDING]: 'Pendiente',
      [EvaluationResult.APPROVED]: 'Aprobado',
      [EvaluationResult.REJECTED]: 'Rechazado',
      [EvaluationResult.OUTSTANDING]: 'Destacado',
    };

    dto.resultLabel = resultLabels[evaluation?.result as EvaluationResult] ?? '';
    dto.createdAt = evaluation?.createdAt;

    return dto;
  }
}
