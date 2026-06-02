import { Injectable } from '@nestjs/common';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';

@Injectable()
export class EditionParticipantService {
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
}
