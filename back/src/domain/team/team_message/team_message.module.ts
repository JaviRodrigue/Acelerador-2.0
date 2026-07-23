import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamMessage } from './entities/team_message.entity';
import { Team } from '../team/entities/team.entity';
import { User } from '../../user/user/entities/user.entity';
import { UserRole } from '../../user/user_role/entities/user_role.entity';
import { Role } from '../../user/role/entities/role.entity';
import { TeamMessageController } from './team_message.controller';
import { TeamMessageService } from './team_message.service';

@Module({
  imports: [TypeOrmModule.forFeature([TeamMessage, Team, User, UserRole, Role])],
  controllers: [TeamMessageController],
  providers: [TeamMessageService],
  exports: [TeamMessageService],
})
export class TeamMessageModule {}
