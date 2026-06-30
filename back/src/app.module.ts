import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import 'dotenv/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getTypeOrmConfig } from './database/typeorm.config';
import { AuthModule } from './domain/auth/auth.module';
import { RoleModule } from './domain/user/role/role.module';
import { UserRoleModule } from './domain/user/user_role/user_role.module';
import { UserModule } from './domain/user/user/user.module';
import { TeamMentorModule } from './domain/team/team_mentor/team_mentor.module';
import { TeamParticipantModule } from './domain/team/team_participant/team_participant.module';
import { TeamModule } from './domain/team/team/team.module';
import { ProjectModule } from './domain/project/project.module';
import { OrganizationMemberModule } from './domain/organization/organization_member/organization_member.module';
import { OrganizationModule } from './domain/organization/organization/organization.module';
import { FollowupModule } from './domain/followup/followup.module';
import { CertificateModule } from './domain/evaluation/certificate/certificate.module';
import { EvaluationModule } from './domain/evaluation/evaluation/evaluation.module';
import { EditionMentorModule } from './domain/edition/edition_mentor/edition_mentor.module';
import { EditionParticipantModule } from './domain/edition/edition_participant/edition_participant.module';
import { EditionModule } from './domain/edition/edition/edition.module';
import { MilestoneModule } from './domain/edition/milestone/milestone.module';
import { AdminModule } from './domain/admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(getTypeOrmConfig()),
    AuthModule,
    RoleModule,
    UserRoleModule,
    UserModule,
    TeamMentorModule,
    TeamParticipantModule,
    TeamModule,
    ProjectModule,
    OrganizationMemberModule,
    OrganizationModule,
    FollowupModule,
    CertificateModule,
    EvaluationModule,
    EditionMentorModule,
    EditionParticipantModule,
    EditionModule,
    MilestoneModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
