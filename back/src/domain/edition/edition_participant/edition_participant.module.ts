import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionParticipantController } from './edition_participant.controller';
import { EditionParticipantService } from './edition_participant.service';
import { EditionParticipant } from './entities/edition_participant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EditionParticipant])],
  controllers: [EditionParticipantController],
  providers: [EditionParticipantService],
})
export class EditionParticipantModule {}

