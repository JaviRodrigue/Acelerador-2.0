import { ConflictException, Injectable } from '@nestjs/common';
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
    return 'This action adds a new organizationMember';
  }

  findAll() {
    return `This action returns all organizationMember`;
  }

  findOne(id: number) {
    return `This action returns a #${id} organizationMember`;
  }

  update(id: number, updateOrganizationMemberDto: UpdateOrganizationMemberDto) {
    return `This action updates a #${id} organizationMember`;
  }

  remove(id: number) {
    return `This action removes a #${id} organizationMember`;
  }

  async associateUser(dto: AssociateUserOrganizationDto): Promise<OrganizationMemberResponseDto> {
    const existing = await this.memberRepository.findOne({
      where: { organizationId: dto.organizationId, userId: dto.userId },
    });
    if (existing) {
      throw new ConflictException('User is already associated to this organization');
    }
    const member = this.memberRepository.create(dto);
    return OrganizationMemberResponseDto.from(await this.memberRepository.save(member));
  }
}
