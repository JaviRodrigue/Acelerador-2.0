import { IsUUID } from 'class-validator';

export class CreateEditionMentorDto {
  @IsUUID()
  editionId: string;

  @IsUUID()
  userId: string;

  @IsUUID()
  organizationId: string;
}
