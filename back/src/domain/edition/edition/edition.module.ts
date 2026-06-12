import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionService } from './edition.service';
import { EditionController } from './edition.controller';
import { Edition } from './entities/edition.entity';
import { Team } from '../../team/team/entities/team.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Edition, Team])],
  controllers: [EditionController],
  providers: [EditionService],
})
export class EditionModule {}
