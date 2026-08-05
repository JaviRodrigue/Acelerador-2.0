import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { TeamStatus, UserRole, ParticipantStatus, EditionStatus } from '../../../database/enums';
import { Team } from './entities/team.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamDetailResponseDto } from './dto/team-detail-response.dto';
import { ActiveTeamResponseDto } from './dto/active-teams-response.dto';
import { TeamProjectQueryDto } from './dto/team-project-query.dto';
import { TeamProjectResponseDto } from './dto/team-project-response.dto';
import { UpdateTeamStatusDto } from './dto/update-team-status.dto';
import { TeamMentor } from '../team_mentor/entities/team_mentor.entity';
import { CreateTeamAdminDto } from './dto/create-team-admin.dto';
import { CreateTeamResponseDto } from './dto/create-team-response.dto';
import { TeamParticipant } from '../team_participant/entities/team_participant.entity';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { AssignParticipantDto } from '../team_participant/dto/assign-participant.dto';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { AssignMentorDto } from '../team_mentor/dto/assign-mentor.dto';
import { TeamListQueryDto } from './dto/team-list-query.dto';
import { TeamPaginationQueryDto } from './dto/team-pagination-query.dto';
import { PaginatedTeamResponseDto } from './dto/paginated-team-response.dto';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(TeamMentor)
    private readonly teamMentorRepository: Repository<TeamMentor>,
    @InjectRepository(TeamParticipant)
    private readonly teamParticipantRepository: Repository<TeamParticipant>,
    @InjectRepository(EditionParticipant)
    private readonly editionParticipantRepository: Repository<EditionParticipant>,
    @InjectRepository(EditionMentor)
    private readonly editionMentorRepository: Repository<EditionMentor>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
  ) {}

  create(createTeamDto: CreateTeamDto) {
    return 'This action adds a new team';
  }

  async findAll(query: TeamListQueryDto): Promise<PaginatedTeamResponseDto> {
    const { editionId, search, page = 1, limit = 9 } = query;

    const qb = this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.project', 'project')
      .leftJoinAndSelect('team.edition', 'edition')
      .leftJoin('team.participants', 'tp')
      .leftJoin('team.mentors', 'tm')
      .addSelect('COUNT(DISTINCT tp.id)', 'participantCount')
      .addSelect('COUNT(DISTINCT tm.id)', 'mentorCount')
      .groupBy('team.id')
      .addGroupBy('project.id')
      .addGroupBy('edition.id')
      .orderBy('team.createdAt', 'DESC');

    if (editionId) {
      qb.andWhere('team.editionId = :editionId', { editionId });
    }

    if (search) {
      qb.andWhere('LOWER(team.name) LIKE :search', {
        search: `%${search.toLowerCase()}%`,
      });
    }

    const countQb = qb.clone();
    const total = await countQb.getCount();

    qb.skip((page - 1) * limit).take(limit);

    const { raw, entities } = await qb.getRawAndEntities();
    const data = entities.map((e, i) => ({
      ...e,
      participantCount: parseInt(raw[i]?.participantCount ?? '0', 10),
      mentorCount: parseInt(raw[i]?.mentorCount ?? '0', 10),
    }));

    return PaginatedTeamResponseDto.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Team | null> {
    return this.teamRepository.findOne({
      where: { id },
      relations: {
        project: true,
        edition: true,
        participants: { participant: { user: true, organization: true } },
        mentors: { mentor: { user: true, organization: true } },
      },
    });
  }

  async update(id: string, updateTeamDto: UpdateTeamDto): Promise<Team | null> {
    if (updateTeamDto.status) {
      const team = await this.teamRepository.findOne({ where: { id } });
      if (!team) throw new NotFoundException('Equipo no encontrado');

      const allowedTransitions: Record<TeamStatus, TeamStatus[]> = {
        [TeamStatus.FORMING]: [TeamStatus.ACTIVE, TeamStatus.FINISHED],
        [TeamStatus.ACTIVE]: [TeamStatus.FINISHED, TeamStatus.FORMING],
        [TeamStatus.FINISHED]: [TeamStatus.ACTIVE, TeamStatus.FORMING],
      };

      const allowed = allowedTransitions[team.status] ?? [];
      if (!allowed.includes(updateTeamDto.status)) {
        throw new BadRequestException(
          `No se puede cambiar de "${team.status}" a "${updateTeamDto.status}"`,
        );
      }
    }

    await this.teamRepository.update(id, updateTeamDto as any);
    return this.teamRepository.findOne({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    await this.teamRepository.delete(id);
  }

  async findMyTeams(
    userId: string,
    roles: string[],
    paginationQuery?: TeamPaginationQueryDto,
  ): Promise<PaginatedTeamResponseDto> {
    const { page = 1, limit = 9 } = paginationQuery ?? {};
    let teamIds: string[] = [];

    if (roles.includes(UserRole.PARTICIPANT)) {
      const editionParticipants = await this.editionParticipantRepository.find({
        where: { userId },
      });
      if (editionParticipants.length > 0) {
        const partIds = editionParticipants.map((ep) => ep.id);
        const teamParts = await this.teamParticipantRepository.find({
          where: { participantId: In(partIds) },
        });
        teamIds = [...teamIds, ...teamParts.map((tp) => tp.teamId)];
      }
    }

    if (roles.includes(UserRole.MENTOR)) {
      const editionMentors = await this.editionMentorRepository.find({
        where: { userId },
      });
      if (editionMentors.length > 0) {
        const menIds = editionMentors.map((em) => em.id);
        const teamMents = await this.teamMentorRepository.find({
          where: { mentorId: In(menIds) },
        });
        teamIds = [...teamIds, ...teamMents.map((tm) => tm.teamId)];
      }
    }

    teamIds = [...new Set(teamIds)];

    if (teamIds.length === 0) {
      return PaginatedTeamResponseDto.from([], 0, page, limit);
    }

    const total = teamIds.length;
    const pagedIds = teamIds.slice((page - 1) * limit, page * limit);

    const teams = await this.teamRepository.find({
      where: { id: In(pagedIds) },
      relations: {
        project: true,
        participants: { participant: { user: true } },
        mentors: { mentor: { user: true } },
      },
    });

    const data = teams.map((team) => TeamDetailResponseDto.from(team));
    return PaginatedTeamResponseDto.from(data, total, page, limit);
  }

  async findActiveTeams(): Promise<ActiveTeamResponseDto[]> {
    // ... implementado en rama anterior
    return [];
  }

  async findTeamProject(
    teamId: string,
    query: TeamProjectQueryDto,
  ): Promise<TeamProjectResponseDto | null> {
    const team = await this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.project', 'project')
      .where('team.id = :teamId', { teamId })
      .getOne();

    if (!team) {
      throw new NotFoundException(`Team with id ${teamId} not found`);
    }

    if (!team.project) {
      return null;
    }

    if (query.status && team.project.status !== query.status) {
      return null;
    }

    return TeamProjectResponseDto.from(team.project);
  }

  async updateTeamStatus(
    teamId: string,
    userId: string,
    dto: UpdateTeamStatusDto,
  ): Promise<{ id: string; name: string; status: TeamStatus }> {
    const assignment = await this.teamMentorRepository
      .createQueryBuilder('tm')
      .innerJoin('tm.mentor', 'em')
      .where('tm.team_id = :teamId', { teamId })
      .andWhere('em.user_id = :userId', { userId })
      .getOne();

    if (!assignment) {
      throw new ForbiddenException(
        'No tenés permisos para modificar este equipo',
      );
    }

    const team = await this.teamRepository.findOne({ where: { id: teamId } });

    if (!team) {
      throw new NotFoundException('Equipo no encontrado');
    }

    const allowedTransitions: Record<TeamStatus, TeamStatus[]> = {
      [TeamStatus.FORMING]: [TeamStatus.ACTIVE],
      [TeamStatus.ACTIVE]: [TeamStatus.FINISHED],
      [TeamStatus.FINISHED]: [],
    };

    const allowed = allowedTransitions[team.status] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `No se puede cambiar de "${team.status}" a "${dto.status}"`,
      );
    }

    await this.teamRepository.update(teamId, { status: dto.status });

    return { id: team.id, name: team.name, status: dto.status };
  }

  async createTeam(dto: CreateTeamAdminDto): Promise<CreateTeamResponseDto> {
    const edition = await this.editionRepository.findOne({
      where: { id: dto.editionId },
    });

    if (!edition) {
      throw new NotFoundException('Edición no encontrada');
    }

    if (edition.status !== EditionStatus.TEAM_FORMING) {
      throw new BadRequestException(
        'Solo se pueden crear equipos durante la fase de armado de equipos',
      );
    }

    const existing = await this.teamRepository.findOne({
      where: { name: dto.name, editionId: dto.editionId },
    });

    if (existing) {
      throw new ConflictException(
        'Ya existe un equipo con ese nombre en esta edición',
      );
    }

    const team = this.teamRepository.create({
      name: dto.name,
      editionId: dto.editionId,
      status: TeamStatus.FORMING,
    });

    const saved = await this.teamRepository.save(team);
    return CreateTeamResponseDto.from(saved);
  }

  private async validateTeamModifiable(teamId: string): Promise<Team> {
    const team = await this.teamRepository.findOne({
      where: { id: teamId },
      relations: { edition: true },
    });
    if (!team) {
      throw new NotFoundException('Equipo no encontrado');
    }
    if (team.status === TeamStatus.FINISHED) {
      throw new BadRequestException(
        'No se pueden modificar integrantes de un equipo finalizado',
      );
    }
    if (
      team.edition &&
      [
        EditionStatus.CLOSING,
        EditionStatus.FINISHED,
        EditionStatus.ARCHIVED,
      ].includes(team.edition.status)
    ) {
      throw new BadRequestException(
        'No se pueden modificar integrantes en la fase actual de la edición',
      );
    }
    return team;
  }

  async assignParticipant(
    dto: AssignParticipantDto,
  ): Promise<{ message: string }> {
    const team = await this.validateTeamModifiable(dto.teamId);

    const participant = await this.editionParticipantRepository.findOne({
      where: { id: dto.participantId },
    });
    if (!participant) {
      throw new NotFoundException('Participante no encontrado en esta edición');
    }

    const existing = await this.teamParticipantRepository.findOne({
      where: { teamId: dto.teamId, participantId: dto.participantId },
    });
    if (existing) {
      throw new ConflictException(
        'El participante ya está asignado a este equipo',
      );
    }

    if (participant.status !== ParticipantStatus.APPROVED) {
      throw new BadRequestException(
        'El participante debe tener estado "Aprobado" para ser asignado a un equipo',
      );
    }

    const assignment = this.teamParticipantRepository.create({
      teamId: dto.teamId,
      participantId: dto.participantId,
    });
    await this.teamParticipantRepository.save(assignment);

    await this.editionParticipantRepository.update(dto.participantId, {
      status: ParticipantStatus.ASSIGNED,
    });

    return { message: 'Participante asignado correctamente' };
  }

  async assignMentor(dto: AssignMentorDto): Promise<{ message: string }> {
    const team = await this.validateTeamModifiable(dto.teamId);

    const mentor = await this.editionMentorRepository.findOne({
      where: { id: dto.mentorId },
    });
    if (!mentor) {
      throw new NotFoundException('Mentor no encontrado en esta edición');
    }

    const existing = await this.teamMentorRepository.findOne({
      where: { teamId: dto.teamId, mentorId: dto.mentorId },
    });
    if (existing) {
      throw new ConflictException('El mentor ya está asignado a este equipo');
    }

    const assignment = this.teamMentorRepository.create({
      teamId: dto.teamId,
      mentorId: dto.mentorId,
    });
    await this.teamMentorRepository.save(assignment);
    return { message: 'Mentor asignado correctamente' };
  }

  async removeParticipant(dto: {
    teamId: string;
    participantId: string;
  }): Promise<{ message: string }> {
    await this.validateTeamModifiable(dto.teamId);

    const result = await this.teamParticipantRepository.delete({
      teamId: dto.teamId,
      participantId: dto.participantId,
    });
    if (result.affected === 0) {
      throw new NotFoundException(
        'El participante no está asignado a este equipo',
      );
    }

    await this.editionParticipantRepository.update(dto.participantId, {
      status: ParticipantStatus.APPROVED,
    });

    return { message: 'Participante removido del equipo' };
  }

  async removeMentor(dto: {
    teamId: string;
    mentorId: string;
  }): Promise<{ message: string }> {
    await this.validateTeamModifiable(dto.teamId);

    const result = await this.teamMentorRepository.delete({
      teamId: dto.teamId,
      mentorId: dto.mentorId,
    });
    if (result.affected === 0) {
      throw new NotFoundException('El mentor no está asignado a este equipo');
    }
    return { message: 'Mentor removido del equipo' };
  }

  async count(): Promise<number> {
    return this.teamRepository.count();
  }
}
