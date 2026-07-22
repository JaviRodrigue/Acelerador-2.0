import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ParticipantStatus } from '../../../../database/enums';
import { CreateEditionParticipantDto } from './create-edition_participant.dto';

export class UpdateEditionParticipantDto extends PartialType(
  CreateEditionParticipantDto,
) {
  @ApiProperty({
    description: 'The status of the participant',
    example: ParticipantStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(ParticipantStatus)
  status?: ParticipantStatus;
}
