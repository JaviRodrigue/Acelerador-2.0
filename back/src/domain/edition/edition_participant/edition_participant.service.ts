import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { EditionParticipant } from './entities/edition_participant.entity';
import { EditionStatus } from '../../../database/enums';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';

@Injectable()
export class EditionParticipantService {
  constructor(
    @InjectRepository(EditionParticipant)
    private readonly editionParticipantRepository: Repository<EditionParticipant>,
  ) {}
  create(createEditionParticipantDto: CreateEditionParticipantDto) {
    return 'This action adds a new editionParticipant';
  }

  findAll() {
    return `This action returns all editionParticipant`;
  }

  findOne(id: number) {
    return `This action returns a #${id} editionParticipant`;
  }

  update(id: number, updateEditionParticipantDto: UpdateEditionParticipantDto) {
    return `This action updates a #${id} editionParticipant`;
  }

  remove(id: number) {
    return `This action removes a #${id} editionParticipant`;
  }

  async findMyStatus(userId: string): Promise<MyParticipationStatusResponseDto> {
    const participation = await this.editionParticipantRepository
      .createQueryBuilder('ep')
      .innerJoinAndSelect('ep.edition', 'edition')
      .where('ep.user_id = :userId', { userId })
      .andWhere('edition.status IN (:...statuses)', {
        statuses: [EditionStatus.OPEN, EditionStatus.ACTIVE, EditionStatus.CLOSING],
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
