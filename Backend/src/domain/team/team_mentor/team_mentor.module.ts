import { Module } from '@nestjs/common';
import { TeamMentorService } from './team_mentor.service';
import { TeamMentorController } from './team_mentor.controller';

@Module({
  controllers: [TeamMentorController],
  providers: [TeamMentorService],
})
export class TeamMentorModule {}
