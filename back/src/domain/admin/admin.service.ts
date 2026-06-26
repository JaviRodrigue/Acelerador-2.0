import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from '../team/team/entities/team.entity';
import { Followup } from '../followup/entities/followup.entity';
import { EditionParticipant } from '../edition/edition_participant/entities/edition_participant.entity';
import { EditionStatus } from '../../database/enums';
import { TeamProgressResponseDto } from './dto/team-progress-response.dto';
import { MentorAlertResponseDto } from './dto/mentor-alerts-response.dto';
import { UserParticipationResponseDto } from './dto/user-participation-response.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Followup)
    private readonly followupRepository: Repository<Followup>,
    @InjectRepository(EditionParticipant)
    private readonly editionParticipantRepository: Repository<EditionParticipant>,
  ) {}

  async getTeamProgress(): Promise<TeamProgressResponseDto[]> {
    const teams = await this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.project', 'project')
      .leftJoinAndSelect('team.participants', 'participants')
      .leftJoinAndSelect('team.followups', 'followups')
      .orderBy('followups.created_at', 'DESC')
      .getMany();

    return teams.map(TeamProgressResponseDto.from);
  }

  async getMentorAlerts(): Promise<MentorAlertResponseDto[]> {
    const followups = await this.followupRepository
      .createQueryBuilder('f')
      .innerJoinAndSelect('f.team', 'team')
      .innerJoinAndSelect('f.mentor', 'editionMentor')
      .innerJoinAndSelect('editionMentor.user', 'user')
      .where('f.alerts IS NOT NULL')
      .andWhere("f.alerts != ''")
      .orderBy('f.created_at', 'DESC')
      .getMany();

    return followups.map(MentorAlertResponseDto.from);
  }

  async getUserParticipation(): Promise<UserParticipationResponseDto[]> {
    const participants = await this.editionParticipantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.user', 'user')
      .innerJoinAndSelect('ep.edition', 'edition')
      .leftJoinAndSelect('ep.organization', 'organization')
      .leftJoinAndSelect('ep.teamAssignments', 'teamAssignments')
      .leftJoinAndSelect('teamAssignments.team', 'team')
      .where('edition.status IN (:...statuses)', {
        statuses: [EditionStatus.OPEN, EditionStatus.ACTIVE, EditionStatus.CLOSING],
      })
      .orderBy('user.last_name', 'ASC')
      .getMany();

    return participants.map(UserParticipationResponseDto.from);
  }
}
