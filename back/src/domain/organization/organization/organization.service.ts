import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { Organization } from './entities/organization.entity';
import { User } from '../../../domain/user/user/entities/user.entity';
import { OrganizationMember } from '../organization_member/entities/organization_member.entity';
import {
  EditionStatus,
  OrganizationMemberRole,
  OrganizationStatus,
} from '../../../database/enums';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { EditionOrganization } from '../../edition/edition_organization/entities/edition_organization.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { ActiveOrganizationResponseDto } from './dto/active-organizations-response.dto';
import { UpdateOrganizationStatusDto } from './dto/update-organization-status.dto';
import { OrganizationListQueryDto } from './dto/organization-list-query.dto';
import { PaginatedOrganizationResponseDto } from './dto/paginated-organization-response.dto';

@Injectable()
export class OrganizationService {
  private readonly ORG_FULL_RELATIONS = {
    members: { user: true },
    editionOrganizations: { edition: true },
    editionParticipants: { edition: true },
    editionMentors: { edition: true },
  };

  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(OrganizationMember)
    private readonly memberRepository: Repository<OrganizationMember>,
    @InjectRepository(EditionParticipant)
    private readonly epRepository: Repository<EditionParticipant>,
    @InjectRepository(EditionMentor)
    private readonly emRepository: Repository<EditionMentor>,
    @InjectRepository(EditionOrganization)
    private readonly eoRepository: Repository<EditionOrganization>,
  ) {}

  private mergeEditions(org: Organization): { id: string; name: string }[] {
    const map = new Map<string, { id: string; name: string }>();

    for (const eo of (org as any).editionOrganizations ?? []) {
      if (eo.edition) map.set(eo.edition.id, { id: eo.edition.id, name: eo.edition.name });
    }
    for (const ep of (org as any).editionParticipants ?? []) {
      if (ep.edition) map.set(ep.edition.id, { id: ep.edition.id, name: ep.edition.name });
    }
    for (const em of (org as any).editionMentors ?? []) {
      if (em.edition) map.set(em.edition.id, { id: em.edition.id, name: em.edition.name });
    }

    return Array.from(map.values());
  }

  private toResponse(org: Organization): any {
    return {
      ...org,
      editions: this.mergeEditions(org),
    };
  }

  async create(
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<Organization> {
    const { referents, ...orgData } = createOrganizationDto;
    const newOrg = this.organizationRepository.create(orgData);
    const savedOrg = await this.organizationRepository.save(newOrg);

    if (referents && referents.length > 0) {
      for (const ref of referents) {
        let user = await this.userRepository.findOne({
          where: { email: ref.email },
        });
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

    const activeEdition = await this.organizationRepository.manager
      .getRepository(Edition)
      .findOne({
        where: [
          { status: EditionStatus.ACTIVE },
          { status: EditionStatus.OPEN },
        ],
        order: { createdAt: 'DESC' },
      });

    if (activeEdition) {
      const existingEo = await this.eoRepository.findOne({
        where: { editionId: activeEdition.id, organizationId: savedOrg.id },
      });
      if (!existingEo) {
        await this.eoRepository.save(
          this.eoRepository.create({
            editionId: activeEdition.id,
            organizationId: savedOrg.id,
          }),
        );
      }
    }

    const created = await this.findOne(savedOrg.id);
    if (!created)
      throw new NotFoundException('Organization not found after creation');
    return created;
  }

  async findAll(query: OrganizationListQueryDto): Promise<PaginatedOrganizationResponseDto> {
    const { type, editionId, search, page = 1, limit = 20 } = query;

    let orgIds: string[] | undefined;

    if (editionId) {
      const orgsWithParticipants = await this.epRepository
        .createQueryBuilder('ep')
        .select('ep.organization_id', 'orgId')
        .where('ep.edition_id = :editionId', { editionId })
        .groupBy('ep.organization_id')
        .getRawMany();

      const orgsWithMentors = await this.emRepository
        .createQueryBuilder('em')
        .select('em.organization_id', 'orgId')
        .where('em.edition_id = :editionId', { editionId })
        .groupBy('em.organization_id')
        .getRawMany();

      const orgsWithDirectEdition = await this.eoRepository
        .createQueryBuilder('eo')
        .select('eo.organization_id', 'orgId')
        .where('eo.edition_id = :editionId', { editionId })
        .groupBy('eo.organization_id')
        .getRawMany();

      orgIds = [...new Set([
        ...orgsWithParticipants.map((r: any) => r.orgId),
        ...orgsWithMentors.map((r: any) => r.orgId),
        ...orgsWithDirectEdition.map((r: any) => r.orgId),
      ])];

      if (orgIds.length === 0) {
        return PaginatedOrganizationResponseDto.from([], 0, page, limit);
      }
    }

    const qb = this.organizationRepository
      .createQueryBuilder('org')
      .leftJoinAndSelect('org.members', 'members')
      .leftJoinAndSelect('members.user', 'memberUser')
      .leftJoinAndSelect('org.editionOrganizations', 'editionOrgs')
      .leftJoinAndSelect('editionOrgs.edition', 'orgEdition')
      .leftJoinAndSelect('org.editionParticipants', 'editionParticipants')
      .leftJoinAndSelect('editionParticipants.edition', 'partEdition')
      .leftJoinAndSelect('org.editionMentors', 'editionMentors')
      .leftJoinAndSelect('editionMentors.edition', 'mentEdition');

    if (type) {
      qb.andWhere('org.type = :type', { type });
    }

    if (orgIds) {
      qb.andWhere('org.id IN (:...orgIds)', { orgIds });
    }

    if (search) {
      qb.andWhere(
        '(LOWER(org.name) LIKE :search OR LOWER(org.description) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    qb.orderBy('org.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [orgs, total] = await qb.getManyAndCount();

    const data = orgs.map((o) => this.toResponse(o));

    return PaginatedOrganizationResponseDto.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<any> {
    const org = await this.organizationRepository.findOne({
      where: { id },
      relations: this.ORG_FULL_RELATIONS,
    });
    return org ? this.toResponse(org) : null;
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

  async findByActiveEdition(): Promise<ActiveOrganizationResponseDto[]> {
    const activeEdition = await this.organizationRepository.manager
      .getRepository(Edition)
      .findOne({
        where: [
          { status: EditionStatus.ACTIVE },
          { status: EditionStatus.OPEN },
        ],
        order: { createdAt: 'DESC' },
      });

    if (!activeEdition) {
      return [];
    }

    const orgsWithParticipants = await this.epRepository
      .createQueryBuilder('ep')
      .select('ep.organization_id', 'orgId')
      .addSelect('COUNT(*)', 'count')
      .where('ep.edition_id = :editionId', { editionId: activeEdition.id })
      .groupBy('ep.organization_id')
      .getRawMany();

    const orgsWithMentors = await this.emRepository
      .createQueryBuilder('em')
      .select('em.organization_id', 'orgId')
      .addSelect('COUNT(*)', 'count')
      .where('em.edition_id = :editionId', { editionId: activeEdition.id })
      .groupBy('em.organization_id')
      .getRawMany();

    const participantMap = new Map(
      orgsWithParticipants.map((r) => [r.orgId, parseInt(r.count)]),
    );
    const mentorMap = new Map(
      orgsWithMentors.map((r) => [r.orgId, parseInt(r.count)]),
    );

    const allOrgIds = [
      ...new Set([...participantMap.keys(), ...mentorMap.keys()]),
    ];
    if (allOrgIds.length === 0) {
      return [];
    }

    const organizations = await this.organizationRepository.findBy({
      id: In(allOrgIds),
    });

    return organizations.map((org) =>
      ActiveOrganizationResponseDto.from(
        org,
        participantMap.get(org.id) ?? 0,
        mentorMap.get(org.id) ?? 0,
      ),
    );
  }

  async updateStatus(
    id: string,
    dto: UpdateOrganizationStatusDto,
  ): Promise<{ id: string; name: string; active: boolean }> {
    const org = await this.organizationRepository.findOne({ where: { id } });
    if (!org) {
      throw new NotFoundException('Organización no encontrada');
    }

    const isActive = dto.status === OrganizationStatus.ACTIVE;

    await this.organizationRepository.update(id, { active: isActive });
    return { id: org.id, name: org.name, active: isActive };
  }
}
