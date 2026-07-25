import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { Organization } from './entities/organization.entity';
import { User } from '../../../domain/user/user/entities/user.entity';
import { OrganizationMember } from '../organization_member/entities/organization_member.entity';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { EditionOrganization } from '../../edition/edition_organization/entities/edition_organization.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      User,
      OrganizationMember,
      EditionParticipant,
      EditionMentor,
      EditionOrganization,
      Edition,
    ]),
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
