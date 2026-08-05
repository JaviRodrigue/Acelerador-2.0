import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamMilestone, TeamMilestoneStatus } from './entities/team_milestone.entity';
import { DeliverTeamMilestoneDto, UpdateTeamMilestoneStatusDto } from './dto/team_milestone.dto';
import { FollowupService } from '../../followup/followup.service';
import { FollowupCategory, UserRole } from '../../../database/enums';

@Injectable()
export class TeamMilestoneService {
  constructor(
    @InjectRepository(TeamMilestone)
    private readonly teamMilestoneRepository: Repository<TeamMilestone>,
    private readonly followupService: FollowupService,
  ) {}

  async findByTeam(teamId: string): Promise<TeamMilestone[]> {
    return this.teamMilestoneRepository.find({
      where: { teamId },
      relations: { milestone: true },
    });
  }

  async deliverMilestone(
    teamId: string,
    milestoneId: string,
    dto: DeliverTeamMilestoneDto,
    userId: string,
    userRoles: string[],
  ): Promise<TeamMilestone> {
    let teamMilestone = await this.teamMilestoneRepository.findOne({
      where: { teamId, milestoneId },
      relations: { milestone: true, team: true },
    });

    if (!teamMilestone) {
      teamMilestone = this.teamMilestoneRepository.create({
        teamId,
        milestoneId,
        status: TeamMilestoneStatus.PENDING,
      });
    }

    if (
      teamMilestone.status === TeamMilestoneStatus.DELIVERED ||
      teamMilestone.status === TeamMilestoneStatus.APPROVED
    ) {
      throw new BadRequestException('El hito ya ha sido entregado o aprobado.');
    }

    teamMilestone.deliveryLink = dto.deliveryLink;
    teamMilestone.comment = dto.comment ?? '';
    teamMilestone.status = TeamMilestoneStatus.DELIVERED;

    const saved = await this.teamMilestoneRepository.save(teamMilestone);

    // Auto-create followup
    const milestoneName = teamMilestone.milestone?.name ?? 'Hito';
    await this.followupService.registerObservation(
      userId,
      {
        teamId,
        category: FollowupCategory.AVANCE,
        content: `El equipo ha entregado el hito: ${milestoneName}. Link: ${dto.deliveryLink}${dto.comment ? `\nComentario: ${dto.comment}` : ''}`,
        isAlert: false,
      },
      userRoles,
    ).catch(e => console.error('Error creating followup for delivery', e));

    return saved;
  }

  async updateStatus(
    teamId: string,
    milestoneId: string,
    dto: UpdateTeamMilestoneStatusDto,
    userId: string,
    userRoles: string[],
  ): Promise<TeamMilestone> {
    const teamMilestone = await this.teamMilestoneRepository.findOne({
      where: { teamId, milestoneId },
      relations: { milestone: true, team: true },
    });

    if (!teamMilestone) {
      throw new NotFoundException('Entregable no encontrado para este equipo y hito.');
    }

    teamMilestone.status = dto.status;
    const saved = await this.teamMilestoneRepository.save(teamMilestone);

    if (dto.comment) {
      const milestoneName = teamMilestone.milestone?.name ?? 'Hito';
      const isAlert = dto.status === TeamMilestoneStatus.OBSERVED;
      const category = isAlert ? FollowupCategory.ALERTA : FollowupCategory.OBSERVACION_GENERAL;
      await this.followupService.registerObservation(
        userId,
        {
          teamId,
          category,
          title: `Evaluación de ${milestoneName} - ${dto.status}`,
          content: dto.comment,
          isAlert,
        },
        userRoles,
      ).catch(e => console.error('Error creating followup for evaluation', e));
    }

    return saved;
  }
}
