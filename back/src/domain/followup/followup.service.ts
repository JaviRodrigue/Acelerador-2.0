import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Followup } from './entities/followup.entity';
import { TeamMentor } from '../team/team_mentor/entities/team_mentor.entity';
import { TeamParticipant } from '../team/team_participant/entities/team_participant.entity';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupStatusDto } from './dto/update-followup-status.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { FollowupStatus, UserRole } from '../../database/enums';

@Injectable()
export class FollowupService {
  constructor(
    @InjectRepository(Followup)
    private readonly followupRepository: Repository<Followup>,
    @InjectRepository(TeamMentor)
    private readonly teamMentorRepository: Repository<TeamMentor>,
    @InjectRepository(TeamParticipant)
    private readonly teamParticipantRepository: Repository<TeamParticipant>,
  ) {}

  async registerObservation(
    userId: string,
    dto: CreateFollowupDto,
    userRoles: string[],
    organizationId?: string,
  ): Promise<Followup> {
    const isAdmin = userRoles.includes(UserRole.ADMIN);
    const isMentor = userRoles.includes(UserRole.MENTOR);
    const isNgoManager = userRoles.includes(UserRole.NGO_MANAGER);

    if (!isAdmin) {
      if (isMentor) {
        if (!dto.teamId) {
          throw new BadRequestException('El mentor debe especificar un equipo');
        }
        const isMentorOnTeam = await this.teamMentorRepository.findOne({
          where: {
            teamId: dto.teamId,
            mentor: { user: { id: userId } },
          },
          relations: { mentor: { user: true } },
        });

        if (!isMentorOnTeam) {
          throw new BadRequestException(
            'No estás asignado como mentor a este equipo',
          );
        }
      } else if (isNgoManager) {
        if (!organizationId) {
          throw new BadRequestException(
            'El usuario de ONG no tiene una organización asignada',
          );
        }
      } else {
        throw new BadRequestException(
          'No tenés permisos para registrar observaciones',
        );
      }
    }

    if (dto.teamId && dto.participantId) {
      const participantOnTeam = await this.teamParticipantRepository.findOne({
        where: {
          teamId: dto.teamId,
          participant: { user: { id: dto.participantId } },
        },
        relations: { participant: { user: true } },
      });

      if (!participantOnTeam) {
        throw new BadRequestException(
          'El participante no pertenece a este equipo',
        );
      }
    }

    const followup = this.followupRepository.create({
      teamId: dto.teamId ?? null,
      authorId: userId,
      participantId: dto.participantId ?? null,
      milestoneId: dto.milestoneId ?? null,
      content: dto.content,
      title: dto.title ?? null,
      category: dto.category,
      isAlert: dto.isAlert ?? false,
      status:
        dto.status ?? (dto.isAlert ? FollowupStatus.PENDING : FollowupStatus.PENDING),
    });

    return this.followupRepository.save(followup);
  }

  /**
   * Resuelve automáticamente todas las alertas abiertas (isAlert, PENDING o
   * IN_REVIEW) asociadas a un equipo e hito. Se usa al aprobar una re-entrega.
   */
  async resolveOpenAlertsForMilestone(
    teamId: string,
    milestoneId: string,
    resolvedById: string,
    resolutionComment?: string,
  ): Promise<number> {
    const open = await this.followupRepository.find({
      where: {
        teamId,
        milestoneId,
        isAlert: true,
        status: In([FollowupStatus.PENDING, FollowupStatus.IN_REVIEW]),
      },
    });

    if (open.length === 0) return 0;

    const now = new Date();
    open.forEach((f) => {
      f.status = FollowupStatus.RESOLVED;
      f.resolvedById = resolvedById;
      f.resolvedAt = now;
      if (resolutionComment) {
        f.resolutionComment = resolutionComment;
      }
    });

    await this.followupRepository.save(open);
    return open.length;
  }

  async updateStatus(
    id: string,
    dto: UpdateFollowupStatusDto,
    userId: string,
    userRoles: string[],
  ): Promise<FollowupResponseDto> {
    const isAdmin = userRoles.includes(UserRole.ADMIN);

    const followup = await this.followupRepository.findOne({
      where: { id },
      relations: { team: true, author: true, participant: true, resolvedBy: true },
    });

    if (!followup) {
      throw new NotFoundException('Seguimiento no encontrado.');
    }

    if (!followup.isAlert) {
      throw new BadRequestException(
        'Solo se puede cambiar el estado de una alerta crítica.',
      );
    }

    const isAuthor = followup.authorId === userId;

    if (!isAdmin && !isAuthor) {
      throw new BadRequestException(
        'No tenés permisos para cambiar el estado de esta alerta.',
      );
    }

    const allowedFrom = {
      [FollowupStatus.PENDING]: [
        FollowupStatus.IN_REVIEW,
        FollowupStatus.RESOLVED,
      ],
      [FollowupStatus.IN_REVIEW]: [
        FollowupStatus.RESOLVED,
        FollowupStatus.PENDING,
      ],
      [FollowupStatus.RESOLVED]: [FollowupStatus.PENDING],
    };

    const current = followup.status ?? FollowupStatus.PENDING;
    const allowed = allowedFrom[current] ?? [];

    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `No se puede cambiar el estado de ${current} a ${dto.status}.`,
      );
    }

    followup.status = dto.status;

    if (dto.status === FollowupStatus.RESOLVED) {
      followup.resolvedById = userId;
      followup.resolvedAt = new Date();
      followup.resolutionComment = dto.comment ?? followup.resolutionComment;
    } else {
      followup.resolutionComment = dto.comment ?? followup.resolutionComment;
    }

    const saved = await this.followupRepository.save(followup);

    return FollowupResponseDto.from(
      await this.followupRepository.findOne({
        where: { id: saved.id },
        relations: {
          team: true,
          author: true,
          participant: true,
          resolvedBy: true,
        },
      }),
    );
  }

  async findAll(
    userId: string,
    userRoles: string[],
    teamId?: string,
    organizationId?: string,
  ): Promise<FollowupResponseDto[]> {
    const isAdmin = userRoles.includes(UserRole.ADMIN);
    const isMentor = userRoles.includes(UserRole.MENTOR);
    const isNgoManager = userRoles.includes(UserRole.NGO_MANAGER);
    const isParticipant = userRoles.includes(UserRole.PARTICIPANT);

    const qb = this.followupRepository
      .createQueryBuilder('f')
      .leftJoinAndSelect('f.team', 'team')
      .leftJoinAndSelect('f.author', 'author')
      .leftJoinAndSelect('f.participant', 'participant')
      .leftJoinAndSelect('f.resolvedBy', 'resolvedBy')
      .orderBy('f.created_at', 'DESC');

    if (teamId) {
      qb.andWhere('f.team_id = :teamId', { teamId });
    }

    if (isParticipant) {
      const participantTeamIds = await this.getParticipantTeamIds(userId);
      if (participantTeamIds.length === 0) {
        return [];
      }
      qb.andWhere(
        '(f.participant_id IS NULL AND f.team_id IN (:...teamIds)) OR f.participant_id = :userId',
        { teamIds: participantTeamIds, userId },
      );
    } else if (isMentor) {
      const mentorTeamIds = await this.getMentorTeamIds(userId);
      if (mentorTeamIds.length === 0) {
        return [];
      }
      qb.andWhere('f.team_id IN (:...teamIds)', {
        teamIds: mentorTeamIds,
      });
    } else if (isNgoManager && organizationId) {
      qb.innerJoin(
        'edition_participants',
        'ep',
        'ep.user_id = f.participant_id',
      );
      qb.andWhere('ep.organization_id = :organizationId', { organizationId });
    }

    const followups = await qb.getMany();
    return followups.map(FollowupResponseDto.from);
  }

  async findByTeam(teamId: string): Promise<FollowupResponseDto[]> {
    const followups = await this.followupRepository.find({
      where: { teamId },
      relations: { team: true, author: true, participant: true, resolvedBy: true },
      order: { createdAt: 'DESC' },
    });
    return followups.map(FollowupResponseDto.from);
  }

  private async getMentorTeamIds(userId: string): Promise<string[]> {
    const assignments = await this.teamMentorRepository.find({
      where: { mentor: { user: { id: userId } } },
      relations: { mentor: { user: true } },
    });
    return assignments.map((a) => a.teamId);
  }

  private async getParticipantTeamIds(userId: string): Promise<string[]> {
    const assignments = await this.teamParticipantRepository.find({
      where: { participant: { user: { id: userId } } },
      relations: { participant: { user: true } },
    });
    return assignments.map((a) => a.teamId);
  }
}
