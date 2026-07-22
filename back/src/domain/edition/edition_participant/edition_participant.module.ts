import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionParticipantController } from './edition_participant.controller';
import { EditionParticipantService } from './edition_participant.service';
import { EditionParticipant } from './entities/edition_participant.entity';
import { User } from '../../user/user/entities/user.entity';
import { Edition } from '../edition/entities/edition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EditionParticipant, User, Edition])],
  controllers: [EditionParticipantController],
  providers: [EditionParticipantService],
})
export class EditionParticipantModule {}

