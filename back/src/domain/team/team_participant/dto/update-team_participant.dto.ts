import { PartialType } from '@nestjs/swagger';
import { CreateTeamParticipantDto } from './create-team_participant.dto';

export class UpdateTeamParticipantDto extends PartialType(
  CreateTeamParticipantDto,
) {}
