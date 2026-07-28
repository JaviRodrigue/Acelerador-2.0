import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Edition } from './entities/edition.entity';
import { EditionParticipant } from '../edition_participant/entities/edition_participant.entity';
import { Team } from '../../team/team/entities/team.entity';
import { TeamModule } from '../../team/team/team.module';
import { EditionController } from './edition.controller';
import { EditionService } from './edition.service';

@Module({
  imports: [TypeOrmModule.forFeature([Edition, EditionParticipant, Team]), forwardRef(() => TeamModule)],
  controllers: [EditionController],
  providers: [EditionService],
  exports: [EditionService],
})
export class EditionModule {}
