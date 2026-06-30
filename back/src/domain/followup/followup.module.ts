import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupController } from './followup.controller';
import { FollowupService } from './followup.service';
import { Followup } from './entities/followup.entity';
import { EditionMentor } from '../edition/edition_mentor/entities/edition_mentor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Followup, EditionMentor])],
  controllers: [FollowupController],
  providers: [FollowupService],
  exports: [FollowupService],
})
export class FollowupModule {}
