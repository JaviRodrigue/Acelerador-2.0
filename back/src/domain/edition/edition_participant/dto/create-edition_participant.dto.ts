import { IsUUID } from 'class-validator';

export class CreateEditionParticipantDto {
  @IsUUID()
  editionId: string;

  @IsUUID()
  userId: string;

  @IsUUID()
  organizationId: string;
}
