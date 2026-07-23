import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupController } from './followup.controller';
import { FollowupService } from './followup.service';
import { Followup } from './entities/followup.entity';
import { TeamMentor } from '../team/team_mentor/entities/team_mentor.entity';
import { TeamParticipant } from '../team/team_participant/entities/team_participant.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Followup, TeamMentor, TeamParticipant]),
  ],
  controllers: [FollowupController],
  providers: [FollowupService],
  exports: [FollowupService],
})
export class FollowupModule {}
