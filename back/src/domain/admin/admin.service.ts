import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Team } from '../team/team/entities/team.entity';
import { Followup } from '../followup/entities/followup.entity';
import { EditionParticipant } from '../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../edition/edition_mentor/entities/edition_mentor.entity';
import {
  EditionStatus,
  MentorStatus,
  UserRole as UserRoleEnum,
} from '../../database/enums';
import { TeamProgressResponseDto } from './dto/team-progress-response.dto';
import { MentorAlertResponseDto } from './dto/mentor-alerts-response.dto';
import { UserParticipationResponseDto } from './dto/user-participation-response.dto';
import { User } from '../user/user/entities/user.entity';
import { Organization } from '../organization/organization/entities/organization.entity';
import { OrganizationMember } from '../organization/organization_member/entities/organization_member.entity';
import { Role } from '../user/role/entities/role.entity';
import { UserRole as UserRoleEntity } from '../user/user_role/entities/user_role.entity';
import { EnrollMentorDto } from './dto/enroll-mentor.dto';
import {
  OngReportResponseDto,
  CompanyReportResponseDto,
} from './dto/organization-report-response.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Followup)
    private readonly followupRepository: Repository<Followup>,
    @InjectRepository(EditionParticipant)
    private readonly editionParticipantRepository: Repository<EditionParticipant>,
    @InjectRepository(EditionMentor)
    private readonly editionMentorRepository: Repository<EditionMentor>,
    private readonly dataSource: DataSource,
  ) {}

  async getTeamProgress(
    editionId?: string,
  ): Promise<TeamProgressResponseDto[]> {
    const query = this.teamRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.project', 'project')
      .leftJoinAndSelect('team.participants', 'participants')
      .leftJoinAndSelect('team.followups', 'followups')
      .leftJoinAndSelect('team.teamMilestones', 'teamMilestones');

    if (editionId) {
      query.where('team.editionId = :editionId', { editionId });
    }

    const teams = await query.orderBy('followups.created_at', 'DESC').getMany();

    return teams.map((team) => TeamProgressResponseDto.from(team));
  }

  async getMentorAlerts(
    status?: string,
  ): Promise<MentorAlertResponseDto[]> {
    const qb = this.followupRepository
      .createQueryBuilder('f')
      .innerJoinAndSelect('f.team', 'team')
      .innerJoinAndSelect('f.author', 'author')
      .leftJoinAndSelect('f.resolvedBy', 'resolvedBy')
      .where('f.is_alert = :isAlert', { isAlert: true });

    if (status) {
      qb.andWhere('f.status = :status', { status });
    }

    qb.addSelect(
      `CASE f.status WHEN 'PENDING' THEN 0 WHEN 'IN_REVIEW' THEN 1 ELSE 2 END`,
      'f_status_order',
    );
    qb.orderBy('f_status_order', 'ASC').addOrderBy('f.created_at', 'DESC');

    const followups = await qb.getMany();

    return followups.map((f) => MentorAlertResponseDto.from(f));
  }

  async getUserParticipation(
    editionId?: string,
  ): Promise<UserParticipationResponseDto[]> {
    const query = this.editionParticipantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.user', 'user')
      .innerJoinAndSelect('ep.edition', 'edition')
      .leftJoinAndSelect('ep.organization', 'organization')
      .leftJoinAndSelect('ep.teamAssignments', 'teamAssignments')
      .leftJoinAndSelect('teamAssignments.team', 'team');

    if (editionId) {
      query.where('ep.editionId = :editionId', { editionId });
    } else {
      query.where('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.OPEN,
          EditionStatus.TEAM_FORMING,
          EditionStatus.EXECUTION,
          EditionStatus.CLOSING,
        ],
      });
    }

    const participants = await query.orderBy('user.last_name', 'ASC').getMany();

    return participants.map((p) => UserParticipationResponseDto.from(p));
  }

  async enrollMentor(dto: EnrollMentorDto): Promise<User> {
    return await this.dataSource.transaction(async (manager) => {
      // 1. Check if user exists
      const existingUser = await manager.findOne(User, {
        where: { email: dto.email },
      });
      if (existingUser) {
        throw new ConflictException('A user with this email already exists');
      }

      // 2. Check if organization exists
      const organization = await manager.findOne(Organization, {
        where: { id: dto.organizationId },
      });
      if (!organization) {
        throw new NotFoundException('Organization not found');
      }

      // 3. Create User
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      const newUser = manager.create(User, {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        password: hashedPassword,
      });
      const savedUser = await manager.save(newUser);

      // 4. Assign MENTOR role
      const mentorRole = await manager.findOne(Role, {
        where: { name: UserRoleEnum.MENTOR },
      });
      if (!mentorRole) {
        throw new NotFoundException('Mentor role not found in system');
      }

      const userRoleRecord = manager.create(UserRoleEntity, {
        user: savedUser,
        role: mentorRole,
      });
      await manager.save(userRoleRecord);

      // 5. Create Organization Member
      const newMember = manager.create(OrganizationMember, {
        user: savedUser,
        organization: organization,
        role: 'COLLABORATOR',
      });
      await manager.save(newMember);

      // 6. Register as EditionMentor if editionId provided
      if (dto.editionId) {
        const editionMentor = manager.create(EditionMentor, {
          editionId: dto.editionId,
          userId: savedUser.id,
          organizationId: dto.organizationId,
          status: MentorStatus.REGISTERED,
        });
        await manager.save(editionMentor);
      }

      return savedUser;
    });
  }

  async getOngReport(editionId: string): Promise<OngReportResponseDto[]> {
    const participants = await this.editionParticipantRepository
      .createQueryBuilder('ep')
      .leftJoinAndSelect('ep.organization', 'organization')
      .where('ep.edition_id = :editionId', { editionId })
      .getMany();

    const byOrg = new Map<string, { org: any; participants: any[] }>();
    for (const ep of participants) {
      if (!ep.organization) continue;
      if (!byOrg.has(ep.organizationId)) {
        byOrg.set(ep.organizationId, {
          org: ep.organization,
          participants: [],
        });
      }
      byOrg.get(ep.organizationId)!.participants.push(ep);
    }

    return Array.from(byOrg.values()).map(({ org, participants }) =>
      OngReportResponseDto.from(org, participants),
    );
  }

  async getCompanyReport(
    editionId: string,
  ): Promise<CompanyReportResponseDto[]> {
    const mentors = await this.editionMentorRepository
      .createQueryBuilder('em')
      .leftJoinAndSelect('em.organization', 'organization')
      .where('em.edition_id = :editionId', { editionId })
      .getMany();

    const byOrg = new Map<string, { org: any; mentors: any[] }>();
    for (const em of mentors) {
      if (!em.organization) continue;
      if (!byOrg.has(em.organizationId)) {
        byOrg.set(em.organizationId, {
          org: em.organization,
          mentors: [],
        });
      }
      byOrg.get(em.organizationId)!.mentors.push(em);
    }

    return Array.from(byOrg.values()).map(({ org, mentors }) =>
      CompanyReportResponseDto.from(org, mentors),
    );
  }
}
