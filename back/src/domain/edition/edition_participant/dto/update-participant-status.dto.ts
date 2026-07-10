import { IsEnum } from 'class-validator';
import { ParticipantStatus } from '../../../../database/enums';

export class UpdateParticipantStatusDto {
  @IsEnum(ParticipantStatus)
  status: ParticipantStatus;
}
