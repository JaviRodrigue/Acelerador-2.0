import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionMentorController } from './edition_mentor.controller';
import { EditionMentorService } from './edition_mentor.service';
import { EditionMentor } from './entities/edition_mentor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EditionMentor])],
  controllers: [EditionMentorController],
  providers: [EditionMentorService],
})
export class EditionMentorModule {}
