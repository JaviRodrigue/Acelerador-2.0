import { IsOptional, IsUUID } from 'class-validator';

export class CreateEditionParticipantDto {
  @IsUUID()
  editionId: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
