import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditionStatus } from '../../../database/enums';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { Edition } from './entities/edition.entity';

@Injectable()
export class EditionService {
  constructor(
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
  ) {}

  async create(createEditionDto: CreateEditionDto): Promise<Edition> {
    this.validateDates(createEditionDto.startDate, createEditionDto.endDate);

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
  }): Promise<Edition[]> {
    const qb = this.editionRepository.createQueryBuilder('edition');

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

    return qb.getMany();
  }

  async findOne(id: string): Promise<Edition> {
    const edition = await this.editionRepository.findOne({
      where: { id },
      relations: {
        projects: true,
        teams: true,
        participants: true,
        mentors: true,
        milestones: true,
      },
    });

    if (!edition) {
      throw new NotFoundException('Edition not found');
    }

    return edition;
  }

  async update(
    id: string,
    updateEditionDto: UpdateEditionDto,
  ): Promise<Edition> {
    const edition = await this.findOne(id);

    const startDate = updateEditionDto.startDate ?? edition.startDate;
    const endDate = updateEditionDto.endDate ?? edition.endDate;
    this.validateDates(startDate, endDate);

    const updated = this.editionRepository.create({
      ...edition,
      ...updateEditionDto,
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
}
