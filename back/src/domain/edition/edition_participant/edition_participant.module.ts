import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionParticipantController } from './edition_participant.controller';
import { EditionParticipantService } from './edition_participant.service';
import { EditionParticipant } from './entities/edition_participant.entity';
import { User } from '../../user/user/entities/user.entity';
import { Edition } from '../edition/entities/edition.entity';
import { TeamParticipant } from '../../team/team_participant/entities/team_participant.entity';
import { Team } from '../../team/team/entities/team.entity';
import { Evaluation } from '../../evaluation/evaluation/entities/evaluation.entity';
import { Followup } from '../../followup/entities/followup.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EditionParticipant, User, Edition, TeamParticipant, Team, Evaluation, Followup])],
  controllers: [EditionParticipantController],
  providers: [EditionParticipantService],
})
export class EditionParticipantModule {}

