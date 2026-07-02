import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
import { Organization } from './entities/organization.entity';
import { User } from '../../../domain/user/user/entities/user.entity';
import { OrganizationMember } from '../organization_member/entities/organization_member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Organization, User, OrganizationMember])],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
