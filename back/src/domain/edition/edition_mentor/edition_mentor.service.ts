import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditionStatus, MentorStatus } from '../../../database/enums';
import { CreateEditionMentorDto } from './dto/create-edition_mentor.dto';
import { UpdateEditionMentorDto } from './dto/update-edition_mentor.dto';
import { EditionMentor } from './entities/edition_mentor.entity';
import { ActiveMentorResponseDto } from './dto/active-mentors-response.dto';

@Injectable()
export class EditionMentorService {
  constructor(
    @InjectRepository(EditionMentor)
    private readonly mentorRepository: Repository<EditionMentor>,
  ) {}

  async create(createDto: CreateEditionMentorDto): Promise<EditionMentor> {
    const existing = await this.mentorRepository.findOne({
      where: {
        editionId: createDto.editionId,
        userId: createDto.userId,
      },
    });

    if (existing) {
      throw new ConflictException(
        'User is already registered as mentor in this edition',
      );
    }

    const mentor = this.mentorRepository.create({
      ...createDto,
      status: MentorStatus.REGISTERED,
    });

    return this.mentorRepository.save(mentor);
  }

  findAll(editionId?: string): Promise<EditionMentor[]> {
    const where: any = {};
    if (editionId) where.editionId = editionId;
    return this.mentorRepository.find({
      where,
      relations: {
        user: true,
        organization: true,
        edition: true,
      },
    });
  }

  async findOne(id: string): Promise<EditionMentor> {
    const mentor = await this.mentorRepository.findOne({
      where: { id },
      relations: {
        user: true,
        organization: true,
        edition: true,
        teamAssignments: true,
      },
    });

    if (!mentor) {
      throw new NotFoundException('EditionMentor not found');
    }

    return mentor;
  }

  async update(
    id: string,
    updateDto: UpdateEditionMentorDto,
  ): Promise<EditionMentor> {
    const mentor = await this.findOne(id);

    const updated = this.mentorRepository.create({
      ...mentor,
      ...updateDto,
    });

    await this.mentorRepository.save(updated);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const mentor = await this.findOne(id);
    await this.mentorRepository.remove(mentor);
  }

  async findByActiveEdition(): Promise<ActiveMentorResponseDto[]> {
    const mentors = await this.mentorRepository
      .createQueryBuilder('em')
      .innerJoin('em.edition', 'edition')
      .leftJoinAndSelect('em.user', 'user')
      .leftJoinAndSelect('em.organization', 'organization')
      .where('edition.status IN (:...statuses)', {
        statuses: [
          EditionStatus.OPEN,
          EditionStatus.ACTIVE,
          EditionStatus.CLOSING,
        ],
      })
      .orderBy('user.last_name', 'ASC')
      .getMany();

    return mentors.map(ActiveMentorResponseDto.from);
  }
}
