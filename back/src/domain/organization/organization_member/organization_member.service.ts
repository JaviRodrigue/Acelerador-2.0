import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrganizationMemberDto } from './dto/create-organization_member.dto';
import { UpdateOrganizationMemberDto } from './dto/update-organization_member.dto';
import { AssociateUserOrganizationDto } from './dto/associate-user-organization.dto';
import { OrganizationMemberResponseDto } from './dto/organization-member-response.dto';
import { OrganizationMember } from './entities/organization_member.entity';

@Injectable()
export class OrganizationMemberService {
  constructor(
    @InjectRepository(OrganizationMember)
    private readonly memberRepository: Repository<OrganizationMember>,
  ) {}
  create(createOrganizationMemberDto: CreateOrganizationMemberDto) {
    const member = this.memberRepository.create(createOrganizationMemberDto);
    return this.memberRepository.save(member);
  }

  findAll() {
    return this.memberRepository.find();
  }

  async findOne(id: string) {
    return this.memberRepository.findOne({ where: { id } });
  }

  async update(
    id: string,
    updateOrganizationMemberDto: UpdateOrganizationMemberDto,
  ): Promise<OrganizationMember> {
    const result = await this.memberRepository.update(
      id,
      updateOrganizationMemberDto,
    );
    if (result.affected === 0) {
      throw new NotFoundException(`OrganizationMember with ID ${id} not found`);
    }
    const updated = await this.findOne(id);
    if (!updated) {
      throw new NotFoundException(`OrganizationMember with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string) {
    await this.memberRepository.delete(id);
  }

  async associateUser(
    dto: AssociateUserOrganizationDto,
  ): Promise<OrganizationMemberResponseDto> {
    const existing = await this.memberRepository.findOne({
      where: { organizationId: dto.organizationId, userId: dto.userId },
    });
    if (existing) {
      throw new ConflictException(
        'User is already associated to this organization',
      );
    }
    const member = this.memberRepository.create(dto);
    return OrganizationMemberResponseDto.from(
      await this.memberRepository.save(member),
    );
  }
}
