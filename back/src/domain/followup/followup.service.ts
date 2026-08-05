import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Followup } from './entities/followup.entity';
import { TeamMentor } from '../team/team_mentor/entities/team_mentor.entity';
import { TeamParticipant } from '../team/team_participant/entities/team_participant.entity';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { UserRole } from '../../database/enums';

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

    if (dto.participantId) {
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
      teamId: dto.teamId,
      authorId: userId,
      participantId: dto.participantId ?? null,
      content: dto.content,
      title: dto.title ?? null,
      category: dto.category,
      isAlert: dto.isAlert ?? false,
    });

    return this.followupRepository.save(followup);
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
        'team_participants',
        'tp',
        'tp.team_id = f.team_id',
      );
      qb.innerJoin(
        'edition_participants',
        'ep',
        'ep.id = tp.participant_id',
      );
      qb.andWhere('ep.organization_id = :organizationId', { organizationId });
    }

    const followups = await qb.getMany();
    return followups.map(FollowupResponseDto.from);
  }

  async findByTeam(teamId: string): Promise<FollowupResponseDto[]> {
    const followups = await this.followupRepository.find({
      where: { teamId },
      relations: { team: true, author: true, participant: true },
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
