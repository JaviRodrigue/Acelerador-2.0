import { Injectable } from '@nestjs/common';
import { EditionService } from '../edition/edition/edition.service';
import { OrganizationService } from '../organization/organization/organization.service';
import { TeamService } from '../team/team/team.service';
import { UserService } from '../user/user/user.service';

@Injectable()
export class StatisticsService {
  constructor(
    private readonly editionService: EditionService,
    private readonly organizationService: OrganizationService,
    private readonly teamService: TeamService,
    private readonly userService: UserService,
  ) {}

  async findAll() {
    const [editions, organizations, teams, participants] = await Promise.all([
      this.editionService.count(),
      this.organizationService.count(),
      this.teamService.count(),
      this.userService.countByRole('PARTICIPANT'),
    ]);

    return {
      editions,
      organizations,
      teams,
      participants,
    };
  }
}
