import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import { Milestone } from './entities/milestone.entity';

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
}
