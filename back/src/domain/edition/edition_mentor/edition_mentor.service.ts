import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditionStatus, MentorStatus, UserRole } from '../../../database/enums';
import { CreateEditionMentorDto } from './dto/create-edition_mentor.dto';
import { UpdateEditionMentorDto } from './dto/update-edition_mentor.dto';
import { EditionMentor } from './entities/edition_mentor.entity';
import { ActiveMentorResponseDto } from './dto/active-mentors-response.dto';
import { UpdateMentorStatusDto } from './dto/update-mentor-status.dto';

@Injectable()
export class EditionMentorService {
  constructor(
    @InjectRepository(EditionMentor)
    private readonly mentorRepository: Repository<EditionMentor>,
  ) {}

  async create(createDto: CreateEditionMentorDto): Promise<EditionMentor> {
    const existing = await this.mentorRepository.findOne({
      where: {
        editionId: createDto.editionId,
        userId: createDto.userId,
      },
    });

    if (existing) {
      throw new ConflictException(
        'User is already registered as mentor in this edition',
      );
    }

    const mentor = this.mentorRepository.create({
      ...createDto,
      status: MentorStatus.REGISTERED,
    });

    return this.mentorRepository.save(mentor);
  }

  findAll(
    editionId?: string,
    organizationId?: string,
    requestUser?: { roles: string[]; organizationId?: string },
  ): Promise<EditionMentor[]> {
    const where: any = {};
    if (editionId) where.editionId = editionId;

    if (requestUser?.roles?.includes(UserRole.COMPANY_MANAGER)) {
      where.organizationId = requestUser.organizationId;
    } else if (organizationId) {
      where.organizationId = organizationId;
    }

    return this.mentorRepository.find({
      where,
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: { team: { project: true, participants: { participant: { user: true } } } },
      },
    });
  }

  async findOne(id: string): Promise<EditionMentor> {
    const mentor = await this.mentorRepository.findOne({
      where: { id },
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: true,
      },
    });

    if (!mentor) {
      throw new NotFoundException('EditionMentor not found');
    }

    return mentor;
  }

  async update(
    id: string,
    updateDto: UpdateEditionMentorDto,
  ): Promise<EditionMentor> {
    const mentor = await this.findOne(id);

    const updated = this.mentorRepository.create({
      ...mentor,
      ...updateDto,
    });

    await this.mentorRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const mentor = await this.findOne(id);
    await this.mentorRepository.remove(mentor);
  }

  async findByActiveEdition(): Promise<ActiveMentorResponseDto[]> {
    const mentors = await this.mentorRepository
      .createQueryBuilder('em')
      .innerJoin('em.edition', 'edition')
      .leftJoinAndSelect('em.user', 'user')
      .leftJoinAndSelect('em.organization', 'organization')
      .where('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.OPEN,
          EditionStatus.TEAM_FORMING,
          EditionStatus.EXECUTION,
          EditionStatus.CLOSING,
        ],
      })
      .orderBy('user.last_name', 'ASC')
      .getMany();

    return mentors.map(ActiveMentorResponseDto.from);
  }

  async updateMentorStatus(
    id: string,
    dto: UpdateMentorStatusDto,
    requestUserRole: string,
  ): Promise<{ id: string; status: MentorStatus }> {
    const mentor = await this.mentorRepository.findOne({ where: { id } });
    if (!mentor) {
      throw new NotFoundException('Mentor no encontrado en la edición');
    }

    const adminTransitions = [
      MentorStatus.PENDING_VALIDATION,
      MentorStatus.APPROVED,
      MentorStatus.ASSIGNED,
      MentorStatus.ACTIVE,
      MentorStatus.FINISHED,
    ];
    const companyTransitions = [MentorStatus.APPROVED, MentorStatus.REJECTED];

    let allowed: MentorStatus[] = [];
    if (requestUserRole === UserRole.ADMIN) {
      allowed = adminTransitions;
    } else if (requestUserRole === UserRole.COMPANY_MANAGER) {
      allowed = companyTransitions;
    } else {
      throw new ForbiddenException(
        'No tenés permisos para cambiar el estado del mentor',
      );
    }

    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `No podés cambiar el estado a ${dto.status} con tu rol actual`,
      );
    }

    await this.mentorRepository.update(id, { status: dto.status });
    return { id: mentor.id, status: dto.status };
  }

  async findPastApprovedMentors(currentEditionId: string, organizationId?: string): Promise<any[]> {
    const qb = this.mentorRepository.createQueryBuilder('em')
      .innerJoinAndSelect('em.user', 'user')
      .leftJoinAndSelect('em.organization', 'organization')
      .where('em.edition_id != :currentEditionId', { currentEditionId })
      .andWhere('em.status IN (:...statuses)', {
        statuses: [
          MentorStatus.APPROVED,
          MentorStatus.ASSIGNED,
          MentorStatus.ACTIVE,
          MentorStatus.FINISHED,
        ],
      });

    if (organizationId) {
      qb.andWhere('em.organization_id = :organizationId', { organizationId });
    }

    const pastMentors = await qb.getMany();

    const currentMentors = await this.mentorRepository.find({
      where: { editionId: currentEditionId },
      select: { userId: true },
    });
    const currentMentorIds = new Set(currentMentors.map(m => m.userId));

    const uniqueUsers = new Map<string, any>();
    for (const m of pastMentors) {
      if (!currentMentorIds.has(m.userId) && !uniqueUsers.has(m.userId)) {
        uniqueUsers.set(m.userId, {
          userId: m.user.id,
          firstName: m.user.firstName,
          lastName: m.user.lastName,
          email: m.user.email,
          organizationId: m.organizationId,
          organizationName: m.organization?.name,
        });
      }
    }

    return Array.from(uniqueUsers.values());
  }

  async bulkAddPastMentors(currentEditionId: string, userIds: string[], organizationId?: string): Promise<void> {
    if (!userIds || userIds.length === 0) return;
    
    const existing = await this.mentorRepository.find({
      where: { editionId: currentEditionId }
    });
    const existingUserIds = new Set(existing.map(m => m.userId));
    const newIds = userIds.filter(id => !existingUserIds.has(id));
    if (newIds.length === 0) return;

    const pastRecords = await this.mentorRepository.createQueryBuilder('em')
      .where('em.user_id IN (:...newIds)', { newIds })
      .orderBy('em.created_at', 'DESC')
      .getMany();

    const orgMap = new Map<string, string>();
    for (const record of pastRecords) {
      if (!orgMap.has(record.userId) && record.organizationId) {
        orgMap.set(record.userId, record.organizationId);
      }
    }

    const toInsert = newIds.map(id => this.mentorRepository.create({
      editionId: currentEditionId,
      userId: id,
      organizationId: organizationId || orgMap.get(id),
      status: MentorStatus.APPROVED,
    }));

    if (toInsert.length > 0) {
      await this.mentorRepository.save(toInsert);
    }
  }
}
