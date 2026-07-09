import { IsOptional, IsUUID } from 'class-validator';

export class CreateEditionMentorDto {
  @IsUUID()
  editionId: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
