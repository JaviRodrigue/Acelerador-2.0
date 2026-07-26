import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../domain/user/user/entities/user.entity';
import { Role } from '../domain/user/role/entities/role.entity';
import { UserRole } from '../domain/user/user_role/entities/user_role.entity';
import { Organization } from '../domain/organization/organization/entities/organization.entity';
import { OrganizationMember } from '../domain/organization/organization_member/entities/organization_member.entity';
import { Edition } from '../domain/edition/edition/entities/edition.entity';
import { EditionParticipant } from '../domain/edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../domain/edition/edition_mentor/entities/edition_mentor.entity';
import { Project } from '../domain/project/entities/project.entity';
import { Team } from '../domain/team/team/entities/team.entity';
import { TeamParticipant } from '../domain/team/team_participant/entities/team_participant.entity';
import { TeamMentor } from '../domain/team/team_mentor/entities/team_mentor.entity';
import { Milestone } from '../domain/edition/milestone/entities/milestone.entity';
import { Certificate } from '../domain/evaluation/certificate/entities/certificate.entity';
import { EditionOrganization } from '../domain/edition/edition_organization/entities/edition_organization.entity';
import { SeedService } from './seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Role,
      UserRole,
      Organization,
      OrganizationMember,
      Edition,
      EditionParticipant,
      EditionMentor,
      Project,
      Team,
      TeamParticipant,
      TeamMentor,
      Milestone,
      Certificate,
      EditionOrganization,
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
