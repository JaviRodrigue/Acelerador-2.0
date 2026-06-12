import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../../database/enums';
import { Team } from './entities/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamDetailResponseDto } from './dto/team-detail-response.dto';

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

  async findMyTeams(
    userId: string,
    role: string,
  ): Promise<TeamDetailResponseDto[]> {
    if (role === UserRole.PARTICIPANT) {
      const team = await this.teamRepository
        .createQueryBuilder('team')
        .innerJoin('team_participants', 'tp', 'tp.team_id = team.id')
        .innerJoin(
          'edition_participants',
          'ep',
          'ep.id = tp.participant_id AND ep.user_id = :userId',
          { userId },
        )
        .leftJoinAndSelect('team.participants', 'participants')
        .leftJoinAndSelect('participants.participant', 'participant')
        .leftJoinAndSelect('participant.user', 'participantUser')
        .leftJoinAndSelect('team.mentors', 'mentors')
        .leftJoinAndSelect('mentors.mentor', 'mentor')
        .leftJoinAndSelect('mentor.user', 'mentorUser')
        .getOne();

      return team ? [TeamDetailResponseDto.from(team)] : [];
    }

    if (role === UserRole.MENTOR) {
      const teams = await this.teamRepository
        .createQueryBuilder('team')
        .innerJoin('team_mentors', 'tm', 'tm.team_id = team.id')
        .innerJoin(
          'edition_mentors',
          'em',
          'em.id = tm.mentor_id AND em.user_id = :userId',
          { userId },
        )
        .leftJoinAndSelect('team.participants', 'participants')
        .leftJoinAndSelect('participants.participant', 'participant')
        .leftJoinAndSelect('participant.user', 'participantUser')
        .leftJoinAndSelect('team.mentors', 'mentors')
        .leftJoinAndSelect('mentors.mentor', 'mentor')
        .leftJoinAndSelect('mentor.user', 'mentorUser')
        .getMany();

      return teams.map((team) => TeamDetailResponseDto.from(team));
    }

    return [];
  }
}
