import { Body, Controller, Get, Param, Patch, Post, UseGuards, Req } from '@nestjs/common';
import { TeamMilestoneService } from './team_milestone.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { DeliverTeamMilestoneDto, UpdateTeamMilestoneStatusDto } from './dto/team_milestone.dto';

@Controller('team-milestones')
@UseGuards(JwtAuthGuard)
export class TeamMilestoneController {
  constructor(private readonly teamMilestoneService: TeamMilestoneService) {}

  @Get(':teamId')
  async findByTeam(@Param('teamId') teamId: string) {
    return this.teamMilestoneService.findByTeam(teamId);
  }

  @Post(':teamId/:milestoneId/deliver')
  async deliverMilestone(
    @Param('teamId') teamId: string,
    @Param('milestoneId') milestoneId: string,
    @Body() dto: DeliverTeamMilestoneDto,
    @Req() req: any,
  ) {
    const user = req.user;
    return this.teamMilestoneService.deliverMilestone(
      teamId,
      milestoneId,
      dto,
      user.id,
      user.roles,
    );
  }

  @Patch(':teamId/:milestoneId/status')
  async updateStatus(
    @Param('teamId') teamId: string,
    @Param('milestoneId') milestoneId: string,
    @Body() dto: UpdateTeamMilestoneStatusDto,
    @Req() req: any,
  ) {
    const user = req.user;
    return this.teamMilestoneService.updateStatus(
      teamId,
      milestoneId,
      dto,
      user.id,
      user.roles,
    );
  }
}
