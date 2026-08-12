import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamMilestone, TeamMilestoneStatus } from './entities/team_milestone.entity';
import { DeliverTeamMilestoneDto, UpdateTeamMilestoneStatusDto } from './dto/team_milestone.dto';
import { FollowupService } from '../../followup/followup.service';
import { FollowupCategory, ProjectStatus } from '../../../database/enums';
import { Milestone, MilestoneType } from '../../edition/milestone/entities/milestone.entity';
import { Team } from '../team/entities/team.entity';
import { Project } from '../../project/entities/project.entity';

@Injectable()
export class TeamMilestoneService {
  private readonly logger = new Logger(TeamMilestoneService.name);

  constructor(
    @InjectRepository(TeamMilestone)
    private readonly teamMilestoneRepository: Repository<TeamMilestone>,
    @InjectRepository(Milestone)
    private readonly milestoneRepository: Repository<Milestone>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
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
    teamMilestone.reviewComment = null;
    teamMilestone.status = TeamMilestoneStatus.DELIVERED;

    const saved = await this.teamMilestoneRepository.save(teamMilestone);

    // Auto-create followup
    const milestoneName = teamMilestone.milestone?.name ?? 'Hito';
    await this.followupService.registerObservation(
      userId,
      {
        teamId,
        milestoneId,
        category: FollowupCategory.AVANCE,
        content: `El equipo ha entregado el hito: ${milestoneName}. Link: ${dto.deliveryLink}${dto.comment ? `\nComentario: ${dto.comment}` : ''}`,
        isAlert: false,
      },
      userRoles,
    ).catch(e => console.error('Error creating followup for delivery', e));

    // Check if all DELIVERABLE milestones are now delivered/approved → auto-present project
    await this.checkAndAutoPresentProject(teamId);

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
    teamMilestone.reviewComment = dto.comment ?? null;
    const saved = await this.teamMilestoneRepository.save(teamMilestone);

    if (dto.comment) {
      const milestoneName = teamMilestone.milestone?.name ?? 'Hito';
      const isAlert = dto.status === TeamMilestoneStatus.OBSERVED;
      const category = isAlert ? FollowupCategory.ALERTA : FollowupCategory.OBSERVACION_GENERAL;
      await this.followupService.registerObservation(
        userId,
        {
          teamId,
          milestoneId,
          category,
          title: `Evaluación de ${milestoneName} - ${dto.status}`,
          content: dto.comment,
          isAlert,
        },
        userRoles,
      ).catch(e => console.error('Error creating followup for evaluation', e));
    }

    // Al aprobar una (re)entrega, se resuelve automáticamente la observación
    // crítica (alerta) generada por la evaluación OBSERVED de ese hito.
    if (dto.status === TeamMilestoneStatus.APPROVED) {
      await this.followupService
        .resolveOpenAlertsForMilestone(
          teamId,
          milestoneId,
          userId,
          'Resuelta automáticamente al aprobar la re-entrega.',
        )
        .catch(e => console.error('Error auto-resolving alert on approval', e));
    }

    return saved;
  }

  /**
   * Checks if all DELIVERABLE milestones for a team's edition have been delivered or approved.
   * If so, auto-transitions the project from IN_DEVELOPMENT to PRESENTED.
   */
  private async checkAndAutoPresentProject(teamId: string): Promise<void> {
    const team = await this.teamRepository.findOne({
      where: { id: teamId },
      relations: { project: true },
    });

    if (!team?.project) return;
    if (team.project.status !== ProjectStatus.IN_DEVELOPMENT) return;

    // Get all DELIVERABLE milestones for this edition
    const deliverableMilestones = await this.milestoneRepository.find({
      where: { editionId: team.editionId, type: MilestoneType.DELIVERABLE },
    });

    if (deliverableMilestones.length === 0) return;

    // Get all team milestones for this team
    const teamMilestones = await this.teamMilestoneRepository.find({
      where: { teamId },
    });

    const teamMilestoneMap = new Map(teamMilestones.map(tm => [tm.milestoneId, tm]));

    // Check if every DELIVERABLE milestone has been delivered or approved
    const allDelivered = deliverableMilestones.every(m => {
      const tm = teamMilestoneMap.get(m.id);
      return tm && (
        tm.status === TeamMilestoneStatus.DELIVERED ||
        tm.status === TeamMilestoneStatus.APPROVED
      );
    });

    if (allDelivered) {
      await this.projectRepository.update(team.project.id, {
        status: ProjectStatus.PRESENTED,
      });
      this.logger.log(
        `Proyecto "${team.project.title}" (${team.project.id}) auto-presentado. Todos los hitos entregables fueron entregados.`,
      );
    }
  }
}

