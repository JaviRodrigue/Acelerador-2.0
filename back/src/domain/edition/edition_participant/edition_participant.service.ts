import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
  EditionStatus,
  EvaluationResult,
  ParticipantStatus,
  UserRole,
  FollowupCategory,
} from '../../../database/enums';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { EditionParticipant } from './entities/edition_participant.entity';
import { User } from '../../user/user/entities/user.entity';
import { Edition } from '../edition/entities/edition.entity';
import { RegisterParticipantDto } from './dto/register-participant.dto';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';
import { ActiveParticipantResponseDto } from './dto/active-participants-response.dto';
import { UpdateParticipantStatusDto } from './dto/update-participant-status.dto';
import { UpdateParticipantMetricsDto } from './dto/update-participant-metrics.dto';
import { TeamParticipant } from '../../team/team_participant/entities/team_participant.entity';
import { Team } from '../../team/team/entities/team.entity';
import { Evaluation } from '../../evaluation/evaluation/entities/evaluation.entity';
import { Followup } from '../../followup/entities/followup.entity';

@Injectable()
export class EditionParticipantService {
  constructor(
    @InjectRepository(EditionParticipant)
    private readonly participantRepository: Repository<EditionParticipant>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
    @InjectRepository(TeamParticipant)
    private readonly teamParticipantRepository: Repository<TeamParticipant>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Evaluation)
    private readonly evaluationRepository: Repository<Evaluation>,
    @InjectRepository(Followup)
    private readonly followupRepository: Repository<Followup>,
  ) {}

  async create(
    createDto: CreateEditionParticipantDto,
  ): Promise<EditionParticipant> {
    const existing = await this.participantRepository.findOne({
      where: {
        editionId: createDto.editionId,
        userId: createDto.userId,
      },
    });

    if (existing) {
      throw new ConflictException('User is already registered in this edition');
    }

    const participant = this.participantRepository.create({
      ...createDto,
      status: ParticipantStatus.REGISTERED,
    });

    return this.participantRepository.save(participant);
  }

  findAll(editionId?: string, organizationId?: string): Promise<EditionParticipant[]> {
    const where: any = {};
    if (editionId) where.editionId = editionId;
    if (organizationId) where.organizationId = organizationId;
    return this.participantRepository.find({
      where,
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: { team: true },
      },
    });
  }

  async findOne(id: string): Promise<EditionParticipant> {
    const participant = await this.participantRepository.findOne({
      where: { id },
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: true,
      },
    });

    if (!participant) {
      throw new NotFoundException('EditionParticipant not found');
    }

    return participant;
  }

  async update(
    id: string,
    updateDto: UpdateEditionParticipantDto,
  ): Promise<EditionParticipant> {
    const participant = await this.findOne(id);

    const updated = this.participantRepository.create({
      ...participant,
      ...updateDto,
    });

    await this.participantRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const participant = await this.findOne(id);
    await this.participantRepository.remove(participant);
  }

  async findMyStatus(
    userId: string,
  ): Promise<MyParticipationStatusResponseDto> {
    const participation = await this.participantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.edition', 'edition')
      .where('ep.user_id = :userId', { userId })
      .andWhere('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.OPEN,
          EditionStatus.TEAM_FORMING,
          EditionStatus.EXECUTION,
          EditionStatus.CLOSING,
        ],
      })
      .orderBy('ep.createdAt', 'DESC')
      .getOne();

    if (!participation) {
      throw new NotFoundException(
        'No tenés participación registrada en ninguna edición activa',
      );
    }

    return MyParticipationStatusResponseDto.from({
      participationId: participation.id,
      editionId: participation.edition.id,
      editionName: participation.edition.name,
      status: participation.status,
      createdAt: participation.createdAt,
    });
  }

  async findByActiveEdition(
    requestUserId: string,
    requestUserRole: string,
    requestUserOrganizationId?: string,
  ): Promise<ActiveParticipantResponseDto[]> {
    const qb = this.participantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.edition', 'edition')
      .leftJoinAndSelect('ep.user', 'user')
      .leftJoinAndSelect('ep.organization', 'organization')
      .leftJoinAndSelect('ep.teamAssignments', 'teamAssignments')
      .leftJoinAndSelect('teamAssignments.team', 'team')
      .leftJoinAndSelect('team.project', 'project')
      .where('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.PLANNED,
          EditionStatus.OPEN,
          EditionStatus.TEAM_FORMING,
          EditionStatus.EXECUTION,
          EditionStatus.CLOSING,
        ],
      });

    if (requestUserRole === UserRole.NGO_MANAGER) {
      qb.andWhere('ep.organization_id = :orgId', {
        orgId: requestUserOrganizationId,
      });
    }

    if (requestUserRole === UserRole.MENTOR) {
      qb.innerJoin('teamAssignments.team', 'mentorTeam')
        .innerJoin('mentorTeam.mentors', 'teamMentor')
        .innerJoin('teamMentor.mentor', 'editionMentor')
        .andWhere('editionMentor.user_id = :userId', { userId: requestUserId });
    }

    const participants = await qb.orderBy('user.last_name', 'ASC').getMany();
    return participants.map(ActiveParticipantResponseDto.from);
  }

  async updateParticipantStatus(
    id: string,
    dto: UpdateParticipantStatusDto,
    requestUserRole: string,
  ): Promise<{ id: string; status: ParticipantStatus }> {
    const participation = await this.participantRepository.findOne({
      where: { id },
    });
    if (!participation) {
      throw new NotFoundException('Participante no encontrado');
    }

    const adminTransitions = [
      ParticipantStatus.APPROVED,
      ParticipantStatus.REJECTED,
      ParticipantStatus.ASSIGNED,
      ParticipantStatus.ACTIVE,
      ParticipantStatus.INACTIVE,
      ParticipantStatus.FINISHED,
    ];
    const ongTransitions = [
      ParticipantStatus.APPROVED,
      ParticipantStatus.REJECTED,
    ];
    const mentorTransitions = [
      ParticipantStatus.FINISHED,
      ParticipantStatus.INACTIVE,
      ParticipantStatus.ACTIVE,
    ];

    let allowed: ParticipantStatus[] = [];
    if (requestUserRole === UserRole.ADMIN) {
      allowed = adminTransitions;
    } else if (requestUserRole === UserRole.NGO_MANAGER) {
      allowed = ongTransitions;
    } else if (requestUserRole === UserRole.MENTOR) {
      allowed = mentorTransitions;
    } else {
      throw new ForbiddenException(
        'No tenés permisos para cambiar el estado del participante',
      );
    }

    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `No podés cambiar el estado a ${dto.status} con tu rol actual`,
      );
    }

    await this.participantRepository.update(id, { status: dto.status });
    return { id: participation.id, status: dto.status };
  }

  async updateMetrics(
    id: string,
    dto: UpdateParticipantMetricsDto,
    reqUser?: any,
  ): Promise<EditionParticipant> {
    let participant = await this.participantRepository.findOne({
      where: { id },
      relations: { teamAssignments: { team: true } },
    });

    if (!participant) {
      participant = await this.participantRepository.findOne({
        where: { userId: id },
        relations: { teamAssignments: { team: true } },
        order: { createdAt: 'DESC' },
      });
    }

    if (!participant) {
      throw new NotFoundException('Participante no encontrado');
    }

    if (dto.attendance !== undefined) {
      const followups = await this.followupRepository.find({
        where: { participantId: participant.userId },
      });

      const parseVal = (str: string): number | null => {
        if (!str) return null;
        if (str.includes('%')) {
          const num = parseInt(str.replace('%', '').trim(), 10);
          return isNaN(num) ? null : num;
        }
        const lower = str.toLowerCase().trim();
        if (lower === 'presente') return 100;
        if (lower === 'ausente') return 0;
        return null;
      };

      const pastValues: number[] = [];
      for (const f of followups) {
        const match = f.content?.match(/Asistencia:\s*([\w%]+)/i);
        if (match && match[1]) {
          const v = parseVal(match[1]);
          if (v !== null) pastValues.push(v);
        }
      }

      const newVal = parseVal(dto.attendance);
      if (newVal !== null) pastValues.push(newVal);

      if (pastValues.length > 0) {
        const avg = Math.round(pastValues.reduce((a, b) => a + b, 0) / pastValues.length);
        participant.attendance = `${avg}%`;
      } else {
        participant.attendance = dto.attendance;
      }
    }

    if (dto.participation !== undefined) participant.participation = dto.participation;
    if (dto.observations !== undefined) participant.observations = dto.observations;

    const savedParticipant = await this.participantRepository.save(participant);

    if (dto.observations && dto.observations.trim() && reqUser?.id) {
      const teamId = participant.teamAssignments?.[0]?.teamId ?? participant.teamAssignments?.[0]?.team?.id;
      if (teamId) {
        const isNgo = reqUser.roles?.includes(UserRole.NGO_MANAGER);
        const followup = this.followupRepository.create({
          teamId,
          authorId: reqUser.id,
          participantId: participant.userId,
          content: dto.observations.trim(),
          title: isNgo ? 'Observación de ONG' : 'Observación de participante',
          category: FollowupCategory.OBSERVACION_GENERAL,
          isAlert: false,
        });
        await this.followupRepository.save(followup);
      }
    }

    return savedParticipant;
  }

  async registerPublic(
    dto: RegisterParticipantDto,
  ): Promise<{ message: string; participationId: string }> {
    const edition = await this.editionRepository.findOne({
      where: { id: dto.editionId },
    });
    if (!edition) {
      throw new NotFoundException('Edición no encontrada');
    }
    if (edition.status !== EditionStatus.OPEN) {
      throw new BadRequestException('La convocatoria no está abierta');
    }

    let user = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (!user) {
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      user = this.userRepository.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: hashedPassword,
      });
      user = await this.userRepository.save(user);
    }

    const existing = await this.participantRepository.findOne({
      where: { editionId: dto.editionId, userId: user.id },
    });
    if (existing) {
      throw new ConflictException('Ya estás registrado en esta edición');
    }

    const participant = this.participantRepository.create({
      editionId: dto.editionId,
      userId: user.id,
      organizationId: dto.organizationId,
      status: ParticipantStatus.PENDING_VALIDATION,
    });
    const saved = await this.participantRepository.save(participant);
    return {
      message:
        'Registro exitoso. Tu solicitud está pendiente de validación por tu ONG.',
      participationId: saved.id,
    };
  }

  async canGraduate(participantId: string): Promise<{ canGraduate: boolean; reason: string }> {
    const participant = await this.participantRepository.findOne({
      where: { id: participantId },
      relations: {
        teamAssignments: { team: { project: true } },
      },
    });

    if (!participant) {
      throw new NotFoundException('Participante no encontrado');
    }

    const teamAssignment = participant.teamAssignments?.[0];
    if (!teamAssignment) {
      return { canGraduate: false, reason: 'El participante no tiene un equipo asignado' };
    }

    const team = await this.teamRepository.findOne({
      where: { id: teamAssignment.teamId },
      relations: { project: true },
    });

    if (!team?.project) {
      return { canGraduate: false, reason: 'El equipo no tiene un proyecto asignado' };
    }

    const evaluations = await this.evaluationRepository.find({
      where: { projectId: team.project.id },
    });

    if (evaluations.length === 0) {
      return { canGraduate: false, reason: 'El proyecto no tiene evaluaciones de jurado' };
    }

    const hasNonApproved = evaluations.some(
      (e) => e.result !== EvaluationResult.APPROVED && e.result !== EvaluationResult.OUTSTANDING,
    );

    if (hasNonApproved) {
      return { canGraduate: false, reason: 'El proyecto tiene evaluaciones pendientes o rechazadas' };
    }

    return { canGraduate: true, reason: 'Elegible para finalizar' };
  }

  async findPastApprovedUsers(currentEditionId: string, organizationId?: string): Promise<any[]> {
    const qb = this.participantRepository.createQueryBuilder('ep')
      .innerJoinAndSelect('ep.user', 'user')
      .leftJoinAndSelect('ep.organization', 'organization')
      .where('ep.edition_id != :currentEditionId', { currentEditionId })
      .andWhere('ep.status IN (:...statuses)', {
        statuses: [
          ParticipantStatus.APPROVED,
          ParticipantStatus.ASSIGNED,
          ParticipantStatus.ACTIVE,
          ParticipantStatus.FINISHED,
        ],
      });

    if (organizationId) {
      qb.andWhere('ep.organization_id = :organizationId', { organizationId });
    }

    const pastParticipations = await qb.getMany();

    const currentParticipants = await this.participantRepository.find({
      where: { editionId: currentEditionId },
      select: { userId: true },
    });
    const currentParticipantIds = new Set(currentParticipants.map(p => p.userId));

    const uniqueUsers = new Map<string, any>();
    for (const p of pastParticipations) {
      if (!currentParticipantIds.has(p.userId) && !uniqueUsers.has(p.userId)) {
        uniqueUsers.set(p.userId, {
          userId: p.user.id,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          email: p.user.email,
          organizationId: p.organizationId,
          organizationName: p.organization?.name,
        });
      }
    }

    return Array.from(uniqueUsers.values());
  }

  async bulkAddPastUsers(currentEditionId: string, userIds: string[], organizationId?: string): Promise<void> {
    if (!userIds || userIds.length === 0) return;
    
    // Verificar que los usuarios no estén en la edición actual
    const existing = await this.participantRepository.find({
      where: { editionId: currentEditionId }
    });
    const existingUserIds = new Set(existing.map(p => p.userId));
    const newIds = userIds.filter(id => !existingUserIds.has(id));
    if (newIds.length === 0) return;

    const pastRecords = await this.participantRepository.createQueryBuilder('ep')
      .where('ep.user_id IN (:...newIds)', { newIds })
      .orderBy('ep.created_at', 'DESC')
      .getMany();

    const orgMap = new Map<string, string>();
    for (const record of pastRecords) {
      if (!orgMap.has(record.userId) && record.organizationId) {
        orgMap.set(record.userId, record.organizationId);
      }
    }

    const toInsert = newIds.map(id => this.participantRepository.create({
      editionId: currentEditionId,
      userId: id,
      organizationId: organizationId || orgMap.get(id),
      status: ParticipantStatus.APPROVED, // Directamente aprobados
    }));

    if (toInsert.length > 0) {
      await this.participantRepository.save(toInsert);
    }
  }
}
