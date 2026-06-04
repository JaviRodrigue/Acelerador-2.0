import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { Edition } from './entities/edition.entity';
import { EditionStatus } from '../../../database/enums';
import { EditionInfoResponseDto } from './dto/edition-info-response.dto';

@Injectable()
export class EditionService {
  constructor(
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
  ) {}
  create(createEditionDto: CreateEditionDto) {
    return 'This action adds a new edition';
  }

  findAll() {
    return `This action returns all edition`;
  }

  findOne(id: number) {
    return `This action returns a #${id} edition`;
  }

  update(id: number, updateEditionDto: UpdateEditionDto) {
    return `This action updates a #${id} edition`;
  }

  remove(id: number) {
    return `This action removes a #${id} edition`;
  }

  async findCurrentEdition(): Promise<EditionInfoResponseDto | null> {
    const activeEdition = await this.editionRepository.findOne({
      where: { status: EditionStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });
    if (activeEdition) {
      return EditionInfoResponseDto.from(activeEdition);
    }

    const openEdition = await this.editionRepository.findOne({
      where: { status: EditionStatus.OPEN },
      order: { createdAt: 'DESC' },
    });
    if (openEdition) {
      return EditionInfoResponseDto.from(openEdition);
    }

    return null;
  }
}
