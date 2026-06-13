import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamStatus, UserRole } from '../../../database/enums';
import { Team } from './entities/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamDetailResponseDto } from './dto/team-detail-response.dto';
import { ActiveTeamResponseDto } from './dto/active-teams-response.dto';
import { TeamProjectQueryDto } from './dto/team-project-query.dto';
import { TeamProjectResponseDto } from './dto/team-project-response.dto';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}

  create(createTeamDto: CreateTeamDto) {
    return 'This action adds a new team';
  }
  findAll() {
    return `This action returns all team`;
  }
  findOne(id: number) {
    return `This action returns a #${id} team`;
  }
  update(id: number, updateTeamDto: UpdateTeamDto) {
    return `This action updates a #${id} team`;
  }
  remove(id: number) {
    return `This action removes a #${id} team`;
  }

  async findMyTeams(userId: string, role: string): Promise<TeamDetailResponseDto[]> {
    // ... el código que está en back, no lo toques
    return [];
  }

  async findActiveTeams(): Promise<ActiveTeamResponseDto[]> {
    // ... el código que está en tu rama, no lo toques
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
}