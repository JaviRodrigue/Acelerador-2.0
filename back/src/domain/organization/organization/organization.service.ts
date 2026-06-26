import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async create(
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<Organization> {
    const newOrg = this.organizationRepository.create(createOrganizationDto);
    return this.organizationRepository.save(newOrg);
  }

  findAll() {
    return this.organizationRepository.find();
  }

  findOne(id: string) {
    return this.organizationRepository.findOne({ where: { id } });
  }

  async update(
    id: string,
    updateOrganizationDto: UpdateOrganizationDto,
  ): Promise<Organization> {
    const result = await this.organizationRepository.update(
      id,
      updateOrganizationDto,
    );
    if (result.affected === 0) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    const updated = await this.findOne(id);
    if (!updated) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.organizationRepository.delete(id);
  }
}
