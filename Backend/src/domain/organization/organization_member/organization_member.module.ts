import { Module } from '@nestjs/common';
import { OrganizationMemberService } from './organization_member.service';
import { OrganizationMemberController } from './organization_member.controller';

@Module({
  controllers: [OrganizationMemberController],
  providers: [OrganizationMemberService],
})
export class OrganizationMemberModule {}
