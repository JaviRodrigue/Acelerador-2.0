import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditionStatus, ParticipantStatus } from '../../../database/enums';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { EditionParticipant } from './entities/edition_participant.entity';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';

@Injectable()
export class EditionParticipantService {
  constructor(
    @InjectRepository(EditionParticipant)
    private readonly participantRepository: Repository<EditionParticipant>,
  ) {}

  async create(
    createDto: CreateEditionParticipantDto,
  ): Promise<EditionParticipant> {
    const existing = await this.participantRepository.findOne({
      where: {
        editionId: createDto.editionId,
        userId: createDto.userId,
      },
    });

    if (existing) {
      throw new ConflictException('User is already registered in this edition');
    }

    const participant = this.participantRepository.create({
      ...createDto,
      status: ParticipantStatus.REGISTERED,
    });

    return this.participantRepository.save(participant);
  }

  findAll(editionId?: string): Promise<EditionParticipant[]> {
    const where: any = {};
    if (editionId) where.editionId = editionId;
    return this.participantRepository.find({
      where,
      relations: {
        user: true,
        organization: true,
        edition: true,
      },
    });
  }

  async findOne(id: string): Promise<EditionParticipant> {
    const participant = await this.participantRepository.findOne({
      where: { id },
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: true,
      },
    });

    if (!participant) {
      throw new NotFoundException('EditionParticipant not found');
    }

    return participant;
  }

  async update(
    id: string,
    updateDto: UpdateEditionParticipantDto,
  ): Promise<EditionParticipant> {
    const participant = await this.findOne(id);

    const updated = this.participantRepository.create({
      ...participant,
      ...updateDto,
    });

    await this.participantRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const participant = await this.findOne(id);
    await this.participantRepository.remove(participant);
  }

  async findMyStatus(
    userId: string,
  ): Promise<MyParticipationStatusResponseDto> {
    const participation = await this.participantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.edition', 'edition')
      .where('ep.user_id = :userId', { userId })
      .andWhere('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.OPEN,
          EditionStatus.ACTIVE,
          EditionStatus.CLOSING,
        ],
      })
      .orderBy('ep.createdAt', 'DESC')
      .getOne();

    if (!participation) {
      throw new NotFoundException(
        'No tenés participación registrada en ninguna edición activa',
      );
    }

    return MyParticipationStatusResponseDto.from({
      participationId: participation.id,
      editionId: participation.edition.id,
      editionName: participation.edition.name,
      status: participation.status,
      createdAt: participation.createdAt,
    });
  }
}
