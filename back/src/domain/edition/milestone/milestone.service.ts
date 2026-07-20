import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import {
  Milestone,
  MilestoneType,
  MilestoneStatus,
} from './entities/milestone.entity';
import { MilestoneResponseDto } from './dto/milestone-response.dto';
import { UpdateMilestoneStatusDto } from './dto/update-milestone-status.dto';

@Injectable()
export class MilestoneService {
  constructor(
    @InjectRepository(Milestone)
    private readonly milestoneRepository: Repository<Milestone>,
  ) {}

  async create(createDto: CreateMilestoneDto): Promise<Milestone> {
    const milestone = this.milestoneRepository.create(createDto);
    return this.milestoneRepository.save(milestone);
  }

  async findAll(editionId?: string): Promise<Milestone[]> {
    const where = editionId ? { editionId } : {};
    return this.milestoneRepository.find({
      where,
      order: { date: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Milestone> {
    const milestone = await this.milestoneRepository.findOne({
      where: { id },
      relations: { edition: true },
    });

    if (!milestone) {
      throw new NotFoundException('Milestone not found');
    }

    return milestone;
  }

  async update(id: string, updateDto: UpdateMilestoneDto): Promise<Milestone> {
    const milestone = await this.findOne(id);

    const updated = this.milestoneRepository.create({
      ...milestone,
      ...updateDto,
    });

    await this.milestoneRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const milestone = await this.findOne(id);
    await this.milestoneRepository.remove(milestone);
  }

  async findByEdition(editionId: string): Promise<MilestoneResponseDto[]> {
    const milestones = await this.milestoneRepository.find({
      where: { editionId },
      order: { date: 'ASC' },
    });
    return milestones.map(MilestoneResponseDto.from);
  }

  async findHitosByEdition(editionId: string): Promise<MilestoneResponseDto[]> {
    const milestones = await this.milestoneRepository.find({
      where: { editionId, type: MilestoneType.REFERENCE },
      order: { date: 'ASC' },
    });
    return milestones.map(MilestoneResponseDto.from);
  }

  async findEntregasByEdition(
    editionId: string,
  ): Promise<MilestoneResponseDto[]> {
    const milestones = await this.milestoneRepository.find({
      where: { editionId, type: MilestoneType.DELIVERABLE },
      order: { date: 'ASC' },
    });
    return milestones.map(MilestoneResponseDto.from);
  }

  async updateStatus(
    id: string,
    dto: UpdateMilestoneStatusDto,
  ): Promise<{ id: string; name: string; status: MilestoneStatus }> {
    const milestone = await this.milestoneRepository.findOne({ where: { id } });
    if (!milestone) {
      throw new NotFoundException('Hito no encontrado');
    }

    if (milestone.status === dto.status) {
      throw new BadRequestException(`El hito ya está en estado ${dto.status}`);
    }

    await this.milestoneRepository.update(id, { status: dto.status });
    return { id: milestone.id, name: milestone.name, status: dto.status };
  }
}
