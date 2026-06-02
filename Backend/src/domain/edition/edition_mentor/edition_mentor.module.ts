import { Module } from '@nestjs/common';
import { EditionMentorService } from './edition_mentor.service';
import { EditionMentorController } from './edition_mentor.controller';

@Module({
  controllers: [EditionMentorController],
  providers: [EditionMentorService],
})
export class EditionMentorModule {}
