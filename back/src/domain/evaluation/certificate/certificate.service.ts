import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { Certificate } from './entities/certificate.entity';
import { CertificateResponseDto } from './dto/certificate-response.dto';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { BulkCertificateDto } from './dto/bulk-certificate.dto';
import {
  CertificateType,
  ParticipantStatus,
  MentorStatus,
  ProjectStatus,
} from '../../../database/enums';

@Injectable()
export class CertificateService {
  constructor(
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
    @InjectRepository(EditionParticipant)
    private readonly epRepository: Repository<EditionParticipant>,
    @InjectRepository(EditionMentor)
    private readonly emRepository: Repository<EditionMentor>,
  ) {}
  create(createCertificateDto: CreateCertificateDto) {
    return 'This action adds a new certificate';
  }

  findAll() {
    return `This action returns all certificate`;
  }

  findOne(id: number) {
    return `This action returns a #${id} certificate`;
  }

  update(id: number, updateCertificateDto: UpdateCertificateDto) {
    return `This action updates a #${id} certificate`;
  }

  remove(id: number) {
    return `This action removes a #${id} certificate`;
  }

  async findMyCertificates(userId: string): Promise<CertificateResponseDto[]> {
    const certificates = await this.certificateRepository
      .createQueryBuilder('cert')
      .innerJoinAndSelect('cert.edition', 'edition')
      .where('cert.user_id = :userId', { userId })
      .orderBy('cert.issued_at', 'DESC')
      .getMany();

    return certificates.map((cert) =>
      CertificateResponseDto.from(cert, cert.edition.name),
    );
  }

  async issueBulk(
    dto: BulkCertificateDto,
  ): Promise<{ issued: number; skipped: number }> {
    let userIdsToProcess: string[] = [];

    if (dto.type === CertificateType.PARTICIPATION) {
      const participants = await this.epRepository
        .createQueryBuilder('ep')
        .innerJoin('ep.teamAssignments', 'tp')
        .innerJoin('tp.team', 't')
        .innerJoin('t.project', 'p')
        .where('ep.editionId = :editionId', { editionId: dto.editionId })
        .andWhere('ep.status = :epStatus', { epStatus: ParticipantStatus.FINISHED })
        .andWhere('p.status = :projectStatus', { projectStatus: ProjectStatus.FINISHED })
        .getMany();
      userIdsToProcess = participants.map((p) => p.userId);
    } else if (dto.type === CertificateType.MENTORSHIP) {
      const mentors = await this.emRepository.find({
        where: {
          editionId: dto.editionId,
          status: MentorStatus.FINISHED,
        },
      });
      userIdsToProcess = mentors.map((m) => m.userId);
    }

    let issued = 0;
    let skipped = 0;

    for (const userId of userIdsToProcess) {
      const existing = await this.certificateRepository.findOne({
        where: {
          userId,
          editionId: dto.editionId,
          type: dto.type,
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      const cert = this.certificateRepository.create({
        userId,
        editionId: dto.editionId,
        type: dto.type,
      });
      await this.certificateRepository.save(cert);
      issued++;
    }

    return { issued, skipped };
  }
}
