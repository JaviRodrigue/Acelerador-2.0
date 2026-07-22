import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificateService } from './certificate.service';
import { CertificateController } from './certificate.controller';
import { Certificate } from './entities/certificate.entity';
import { EditionParticipant } from '../../edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Certificate, EditionParticipant, EditionMentor]),
  ],
  controllers: [CertificateController],
  providers: [CertificateService],
})
export class CertificateModule {}

