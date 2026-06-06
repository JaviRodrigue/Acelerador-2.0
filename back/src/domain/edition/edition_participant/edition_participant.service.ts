import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParticipantStatus } from '../../../database/enums';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { EditionParticipant } from './entities/edition_participant.entity';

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

  findAll(): Promise<EditionParticipant[]> {
    return this.participantRepository.find({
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
}
