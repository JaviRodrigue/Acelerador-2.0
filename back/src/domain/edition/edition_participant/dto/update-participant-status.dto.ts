import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ParticipantStatus } from '../../../../database/enums';

export class UpdateParticipantStatusDto {
  @ApiProperty({
    description: 'The status of the participant',
    example: ParticipantStatus.ACTIVE,
  })
  @IsEnum(ParticipantStatus)
  status: ParticipantStatus;
}
