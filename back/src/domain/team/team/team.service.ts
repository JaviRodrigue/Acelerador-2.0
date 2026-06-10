import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamStatus } from '../../../database/enums';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { ActiveTeamResponseDto } from './dto/active-teams-response.dto';
import { Team } from './entities/team.entity';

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

  async findActiveTeams(): Promise<ActiveTeamResponseDto[]> {
    const teams = await this.teamRepository
      .createQueryBuilder('team')
      .where('team.status = :status', { status: TeamStatus.ACTIVE })
      .getMany();

    return teams.map((team) => ActiveTeamResponseDto.from(team));
  }
}
