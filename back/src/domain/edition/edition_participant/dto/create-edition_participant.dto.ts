import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateEditionParticipantDto {
  @ApiProperty({ description: 'The ID of the edition' })
  @IsUUID()
  editionId: string;

  @ApiProperty({ description: 'The ID of the user' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'The ID of the organization' })
  @IsUUID()
  organizationId: string;
}
