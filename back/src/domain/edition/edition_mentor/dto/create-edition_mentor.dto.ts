import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class CreateEditionMentorDto {
  @ApiProperty({ description: 'The ID of the edition' })
  @IsUUID()
  editionId: string;

  @ApiProperty({ description: 'The ID of the user' })
  @IsUUID()
  userId: string;

  @ApiProperty({
    description: 'The ID of the organization',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
