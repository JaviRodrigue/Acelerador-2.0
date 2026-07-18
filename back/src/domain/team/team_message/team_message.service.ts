import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamMessage } from './entities/team_message.entity';
import { Team } from '../team/entities/team.entity';
import { TeamMessageResponseDto } from './dto/team-message-response.dto';
import { CreateTeamMessageDto } from './dto/create-team-message.dto';

@Injectable()
export class TeamMessageService {
  constructor(
    @InjectRepository(TeamMessage)
    private readonly messageRepository: Repository<TeamMessage>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}

  async findByTeam(teamId: string): Promise<TeamMessageResponseDto[]> {
    const team = await this.teamRepository.findOne({ where: { id: teamId } });
    if (!team) {
      throw new NotFoundException('Equipo no encontrado');
    }

    const messages = await this.messageRepository
      .createQueryBuilder('msg')
      .leftJoinAndSelect('msg.user', 'user')
      .where('msg.team_id = :teamId', { teamId })
      .orderBy('msg.created_at', 'ASC')
      .getMany();

    return messages.map(TeamMessageResponseDto.from);
  }

  async create(
    teamId: string,
    userId: string,
    dto: CreateTeamMessageDto,
  ): Promise<TeamMessageResponseDto> {
    const team = await this.teamRepository.findOne({ where: { id: teamId } });
    if (!team) {
      throw new NotFoundException('Equipo no encontrado');
    }

    const message = this.messageRepository.create({
      teamId,
      userId,
      content: dto.content,
    });
    const saved = await this.messageRepository.save(message);

    const full = await this.messageRepository
      .createQueryBuilder('msg')
      .leftJoinAndSelect('msg.user', 'user')
      .where('msg.id = :id', { id: saved.id })
      .getOne();

    return TeamMessageResponseDto.from(full);
  }
}
