import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Team } from '../team/team/entities/team.entity';
import { Followup } from '../followup/entities/followup.entity';
import { EditionParticipant } from '../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../edition/edition_mentor/entities/edition_mentor.entity';
import { User } from '../user/user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Team, Followup, EditionParticipant, EditionMentor, User])],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
