import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, In } from 'typeorm';
import { EditionStatus, ParticipantStatus, TeamStatus } from '../../../database/enums';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { EditionListQueryDto } from './dto/edition-list-query.dto';
import {
  EditionListItemDto,
  PaginatedEditionResponseDto,
} from './dto/edition-list-response.dto';
import { Edition } from './entities/edition.entity';
import { EditionInfoResponseDto } from './dto/edition-info-response.dto';
import { EditionDetailResponseDto } from './dto/edition-detail-response.dto';
import { UpdateEditionStatusDto } from './dto/update-edition-status.dto';
import { EditionParticipant } from '../edition_participant/entities/edition_participant.entity';
import { Team } from '../../team/team/entities/team.entity';

@Injectable()
export class EditionService {
  constructor(
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
    @InjectRepository(EditionParticipant)
    private readonly participantRepository: Repository<EditionParticipant>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}
  async create(createEditionDto: CreateEditionDto): Promise<Edition> {
    this.validateDates(createEditionDto.startDate, createEditionDto.endDate);

    const activeEdition = await this.editionRepository.findOne({
      where: { status: In([EditionStatus.TEAM_FORMING, EditionStatus.EXECUTION]) },
    });
    if (activeEdition) {
      throw new BadRequestException(
        'No se puede crear una edición porque ya hay una edición en curso.',
      );
    }

    const nonFinishedCount = await this.editionRepository.count({
      where: {
        status: Not(In([EditionStatus.FINISHED, EditionStatus.ARCHIVED, EditionStatus.TEAM_FORMING, EditionStatus.EXECUTION])),
      },
    });
    if (nonFinishedCount > 0) {
      throw new BadRequestException(
        'No se puede crear una edición porque hay ediciones previas sin finalizar.',
      );
    }

    const edition = this.editionRepository.create({
      ...createEditionDto,
      status: EditionStatus.PLANNED,
    });

    return this.editionRepository.save(edition);
  }

  async findAll(query: {
    status?: string;
    search?: string;
    from?: string;
    to?: string;
  }): Promise<(Edition & { teamCount?: number })[]> {
    const qb = this.editionRepository
      .createQueryBuilder('edition')
      .leftJoin('edition.teams', 'team')
      .addSelect('COUNT(team.id)', 'teamCount')
      .groupBy('edition.id');

    if (query.status) {
      qb.andWhere('edition.status = :status', { status: query.status });
    }

    if (query.search) {
      qb.andWhere('LOWER(edition.name) LIKE LOWER(:search)', {
        search: `%${query.search}%`,
      });
    }

    if (query.from) {
      qb.andWhere('edition.startDate >= :from', { from: query.from });
    }

    if (query.to) {
      qb.andWhere('edition.endDate <= :to', { to: query.to });
    }

    const { raw, entities } = await qb.getRawAndEntities();
    return entities.map((e, i) => ({
      ...e,
      teamCount: parseInt(raw[i]?.teamCount ?? '0', 10),
    }));
  }

  async findOne(id: string): Promise<Edition> {
    const edition = await this.editionRepository.findOne({
      where: { id },
      relations: {
        projects: true,
        teams: true,
        participants: { user: true, organization: true },
        mentors: { user: true, organization: true },
        milestones: true,
      },
    });

    if (!edition) {
      throw new NotFoundException('Edition not found');
    }

    return edition;
  }

  async findDetail(id: string): Promise<EditionDetailResponseDto> {
    const edition = await this.findOne(id);
    return EditionDetailResponseDto.from(edition);
  }

  async update(
    id: string,
    updateEditionDto: UpdateEditionDto,
  ): Promise<Edition> {
    const edition = await this.findOne(id);

    if (updateEditionDto.status && updateEditionDto.status !== edition.status) {
      throw new BadRequestException(
        'Para cambiar el estado de una edición use el endpoint PATCH /edition/:id/status',
      );
    }

    const { status: _, ...fieldsOnly } = updateEditionDto;

    const startDate = fieldsOnly.startDate ?? edition.startDate;
    const endDate = fieldsOnly.endDate ?? edition.endDate;
    this.validateDates(startDate, endDate);

    const updated = this.editionRepository.create({
      ...edition,
      ...fieldsOnly,
    });

    await this.editionRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const edition = await this.findOne(id);
    await this.editionRepository.remove(edition);
  }

  private validateDates(startDate: string, endDate: string): void {
    if (new Date(startDate) >= new Date(endDate)) {
      throw new BadRequestException('startDate must be before endDate');
    }
  }

  async findAllPaginated(
    query: EditionListQueryDto,
  ): Promise<PaginatedEditionResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.editionRepository
      .createQueryBuilder('edition')
      .leftJoin('edition.teams', 'team')
      .addSelect('COUNT(team.id)', 'teamCount')
      .groupBy('edition.id')
      .orderBy('edition.startDate', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const { raw, entities } = await qb.getRawAndEntities();

    const total = await this.editionRepository
      .createQueryBuilder('edition')
      .getCount();

    const data = entities.map((edition, index) => {
      const teamCount = parseInt(raw[index]?.teamCount ?? '0', 10);
      return EditionListItemDto.from(edition, teamCount);
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findCurrentEdition(): Promise<EditionInfoResponseDto | null> {
    const edition = await this.editionRepository.findOne({
      where: {
        status: In([
          EditionStatus.PLANNED,
          EditionStatus.OPEN,
          EditionStatus.TEAM_FORMING,
          EditionStatus.EXECUTION,
          EditionStatus.CLOSING,
        ]),
      },
      order: { createdAt: 'DESC' },
    });
    return edition ? EditionInfoResponseDto.from(edition) : null;
  }

  async count(): Promise<number> {
    return this.editionRepository.count();
  }

  async updateStatus(
    id: string,
    dto: UpdateEditionStatusDto,
  ): Promise<{ id: string; name: string; status: EditionStatus }> {
    const edition = await this.editionRepository.findOne({ where: { id } });
    if (!edition) {
      throw new NotFoundException('Edición no encontrada');
    }

    const validTransitions: Record<EditionStatus, EditionStatus[]> = {
      [EditionStatus.PLANNED]: [EditionStatus.OPEN],
      [EditionStatus.OPEN]: [EditionStatus.TEAM_FORMING, EditionStatus.PLANNED],
      [EditionStatus.TEAM_FORMING]: [EditionStatus.EXECUTION, EditionStatus.OPEN],
      [EditionStatus.EXECUTION]: [EditionStatus.CLOSING],
      [EditionStatus.CLOSING]: [EditionStatus.FINISHED],
      [EditionStatus.FINISHED]: [EditionStatus.ARCHIVED],
      [EditionStatus.ARCHIVED]: [],
    };
    const allowed = validTransitions[edition.status] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `No se puede cambiar de ${edition.status} a ${dto.status}`,
      );
    }

    await this.editionRepository.update(id, { status: dto.status });

    if (dto.status === EditionStatus.EXECUTION) {
      await this.participantRepository.update(
        { editionId: id, status: ParticipantStatus.ASSIGNED },
        { status: ParticipantStatus.ACTIVE },
      );
      await this.teamRepository.update(
        { editionId: id, status: TeamStatus.FORMING },
        { status: TeamStatus.ACTIVE },
      );
    }

    if (dto.status === EditionStatus.CLOSING) {
      await this.teamRepository.update(
        { editionId: id, status: TeamStatus.ACTIVE },
        { status: TeamStatus.FINISHED },
      );
      // Also transition participants ACTIVE → FINISHED
      await this.participantRepository.update(
        { editionId: id, status: ParticipantStatus.ACTIVE },
        { status: ParticipantStatus.FINISHED },
      );
      // Also transition mentors ACTIVE → FINISHED
      await this.editionRepository.manager.query(
        `UPDATE edition_mentors SET status = $1 WHERE edition_id = $2 AND status = $3`,
        ['FINISHED', id, 'ACTIVE'],
      );
      // Transition IN_DEVELOPMENT projects to PRESENTED so judges can evaluate them
      await this.editionRepository.manager.query(
        `UPDATE projects SET status = $1 WHERE edition_id = $2 AND status = $3`,
        ['PRESENTED', id, 'IN_DEVELOPMENT'],
      );
    }

    return { id: edition.id, name: edition.name, status: dto.status };
  }

  private readonly logger = new Logger(EditionService.name);

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async archiveExpiredEditions() {
    this.logger.log('Comprobando ediciones expiradas para archivar automáticamente...');
    const today = new Date().toISOString().split('T')[0]; // format YYYY-MM-DD
    
    // Buscar ediciones cuya endDate es anterior a hoy y no están archivadas
    const expiredEditions = await this.editionRepository.createQueryBuilder('edition')
      .where('edition.end_date < :today', { today })
      .andWhere('edition.status != :status', { status: EditionStatus.ARCHIVED })
      .getMany();

    if (expiredEditions.length > 0) {
      this.logger.log(`Se encontraron ${expiredEditions.length} edición(es) para archivar.`);
      for (const edition of expiredEditions) {
        await this.editionRepository.update(edition.id, { status: EditionStatus.ARCHIVED });
        this.logger.log(`Edición ${edition.id} (${edition.name}) archivada correctamente.`);
      }
    } else {
      this.logger.log('No se encontraron ediciones expiradas para archivar.');
    }
  }
}
