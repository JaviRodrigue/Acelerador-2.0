import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamMilestone } from './entities/team_milestone.entity';
import { TeamMilestoneService } from './team_milestone.service';
import { TeamMilestoneController } from './team_milestone.controller';
import { FollowupModule } from '../../followup/followup.module';
import { Milestone } from '../../edition/milestone/entities/milestone.entity';
import { Team } from '../team/entities/team.entity';
import { Project } from '../../project/entities/project.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TeamMilestone, Milestone, Team, Project]),
    FollowupModule,
  ],
  controllers: [TeamMilestoneController],
  providers: [TeamMilestoneService],
  exports: [TeamMilestoneService],
})
export class TeamMilestoneModule {}
