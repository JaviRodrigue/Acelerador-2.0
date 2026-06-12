import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { Certificate } from './entities/certificate.entity';
import { CertificateResponseDto } from './dto/certificate-response.dto';

@Injectable()
export class CertificateService {
  constructor(
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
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
}
