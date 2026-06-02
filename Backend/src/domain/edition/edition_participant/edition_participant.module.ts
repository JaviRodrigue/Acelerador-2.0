import { Module } from '@nestjs/common';
import { EditionParticipantService } from './edition_participant.service';
import { EditionParticipantController } from './edition_participant.controller';

@Module({
  controllers: [EditionParticipantController],
  providers: [EditionParticipantService],
})
export class EditionParticipantModule {}
