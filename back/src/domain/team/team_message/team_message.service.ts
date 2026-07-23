import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamMessage } from './entities/team_message.entity';
import { Team } from '../team/entities/team.entity';
import { UserRole } from '../../user/user_role/entities/user_role.entity';
import { TeamMessageResponseDto } from './dto/team-message-response.dto';
import { CreateTeamMessageDto } from './dto/create-team-message.dto';

@Injectable()
export class TeamMessageService {
  constructor(
    @InjectRepository(TeamMessage)
    private readonly messageRepository: Repository<TeamMessage>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  /**
   * Obtiene el primer rol de cada usuario en un batch.
   */
  private async getUserRoleMap(userIds: string[]): Promise<Map<string, string>> {
    if (userIds.length === 0) return new Map();

    const userRoles = await this.userRoleRepository
      .createQueryBuilder('ur')
      .leftJoinAndSelect('ur.role', 'role')
      .where('ur.user_id IN (:...userIds)', { userIds })
      .getMany();

    const map = new Map<string, string>();
    for (const ur of userRoles) {
      if (!map.has(ur.userId)) {
        map.set(ur.userId, ur.role.name);
      }
    }
    return map;
  }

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

    const userIds = [...new Set(messages.map((m) => m.userId))];
    const roleMap = await this.getUserRoleMap(userIds);

    return messages.map((m) => TeamMessageResponseDto.from(m, roleMap.get(m.userId)));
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

    const roleMap = await this.getUserRoleMap([userId]);

    return TeamMessageResponseDto.from(full, roleMap.get(userId));
  }
}
