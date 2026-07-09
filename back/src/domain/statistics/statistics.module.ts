import { Module, forwardRef } from '@nestjs/common';
import { StatisticsController } from './statistics.controller';
import { StatisticsService } from './statistics.service';
import { EditionModule } from '../edition/edition/edition.module';
import { OrganizationModule } from '../organization/organization/organization.module';
import { TeamModule } from '../team/team/team.module';
import { UserModule } from '../user/user/user.module';

@Module({
  imports: [
    forwardRef(() => EditionModule),
    forwardRef(() => OrganizationModule),
    forwardRef(() => TeamModule),
    forwardRef(() => UserModule),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
})
export class StatisticsModule {}
