import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { Organization } from './entities/organization.entity';
import { User } from '../../../domain/user/user/entities/user.entity';
import { OrganizationMember } from '../organization_member/entities/organization_member.entity';
import { OrganizationMemberRole } from '../../../database/enums';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(OrganizationMember)
    private readonly memberRepository: Repository<OrganizationMember>,
  ) {}

  async create(
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<Organization> {
    const { referents, ...orgData } = createOrganizationDto;
    const newOrg = this.organizationRepository.create(orgData);
    const savedOrg = await this.organizationRepository.save(newOrg);

    if (referents && referents.length > 0) {
      for (const ref of referents) {
        let user = await this.userRepository.findOne({ where: { email: ref.email } });
        if (!user) {
          const hashedPassword = await bcrypt.hash('12345678', 10);
          user = this.userRepository.create({
            firstName: ref.firstName,
            lastName: ref.lastName,
            email: ref.email,
            password: hashedPassword,
          });
          user = await this.userRepository.save(user);
        }

        const existing = await this.memberRepository.findOne({
          where: { organizationId: savedOrg.id, userId: user.id },
        });
        if (!existing) {
          const member = this.memberRepository.create({
            organizationId: savedOrg.id,
            userId: user.id,
            role: OrganizationMemberRole.REPRESENTATIVE,
            jobTitle: ref.jobTitle,
          });
          await this.memberRepository.save(member);
        }
      }
    }

    const created = await this.findOne(savedOrg.id);
    if (!created) throw new NotFoundException('Organization not found after creation');
    return created;
  }

  findAll() {
    return this.organizationRepository.find({
      relations: { members: { user: true } },
    });
  }

  findOne(id: string) {
    return this.organizationRepository.findOne({
      where: { id },
      relations: { members: { user: true } },
    });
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

  async count(): Promise<number> {
    return this.organizationRepository.count();
  }
}
