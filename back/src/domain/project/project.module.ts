import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { Project } from './entities/project.entity';
import { Team } from '../team/team/entities/team.entity';
import { Edition } from '../edition/edition/entities/edition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, Team, Edition])],
  controllers: [ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule {}
