import { Injectable } from '@nestjs/common';
import { CreateEditionMentorDto } from './dto/create-edition_mentor.dto';
import { UpdateEditionMentorDto } from './dto/update-edition_mentor.dto';

@Injectable()
export class EditionMentorService {
  create(createEditionMentorDto: CreateEditionMentorDto) {
    return 'This action adds a new editionMentor';
  }

  findAll() {
    return `This action returns all editionMentor`;
  }

  findOne(id: number) {
    return `This action returns a #${id} editionMentor`;
  }

  update(id: number, updateEditionMentorDto: UpdateEditionMentorDto) {
    return `This action updates a #${id} editionMentor`;
  }

  remove(id: number) {
    return `This action removes a #${id} editionMentor`;
  }
}
