import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionModule } from '../../edition/edition/edition.module';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { TeamMentor } from '../team_mentor/entities/team_mentor.entity';
import { TeamParticipant } from '../team_participant/entities/team_participant.entity';
import { User } from '../../user/user/entities/user.entity';
import { Project } from '../../project/entities/project.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { Team } from './entities/team.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Team,
      TeamParticipant,
      TeamMentor,
      EditionParticipant,
      EditionMentor,
      User,
      Project,
      Edition,
    ]),
    forwardRef(() => EditionModule),
  ],
  controllers: [TeamController],
  providers: [TeamService],
  exports: [TeamService],
})
export class TeamModule {}
