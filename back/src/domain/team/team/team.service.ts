import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamStatus, UserRole } from '../../../database/enums';
import { Team } from './entities/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamDetailResponseDto } from './dto/team-detail-response.dto';
import { ActiveTeamResponseDto } from './dto/active-teams-response.dto';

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
}