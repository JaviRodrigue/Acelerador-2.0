import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionParticipantService } from './edition_participant.service';
import { EditionParticipantController } from './edition_participant.controller';
import { EditionParticipant } from './entities/edition_participant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EditionParticipant])],
  controllers: [EditionParticipantController],
  providers: [EditionParticipantService],
})
export class EditionParticipantModule {}

