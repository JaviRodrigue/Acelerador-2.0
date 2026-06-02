import { Module } from '@nestjs/common';
import { TeamParticipantService } from './team_participant.service';
import { TeamParticipantController } from './team_participant.controller';

@Module({
  controllers: [TeamParticipantController],
  providers: [TeamParticipantService],
})
export class TeamParticipantModule {}
