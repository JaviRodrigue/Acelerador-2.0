import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamMilestone } from './entities/team_milestone.entity';
import { TeamMilestoneService } from './team_milestone.service';
import { TeamMilestoneController } from './team_milestone.controller';
import { FollowupModule } from '../../followup/followup.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TeamMilestone]),
    FollowupModule,
  ],
  controllers: [TeamMilestoneController],
  providers: [TeamMilestoneService],
  exports: [TeamMilestoneService],
})
export class TeamMilestoneModule {}
